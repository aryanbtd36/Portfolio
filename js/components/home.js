/**
 * HOME VIEW COMPONENT
 * Renders the complete, continuous single-page showcase.
 *
 * Section order and visibility are driven by siteSettings.sections (managed
 * from the Admin Panel → Site Settings). The hero always renders first and
 * is never hidden. If siteSettings is missing, a safe default order is used.
 * Also sets up the IntersectionObserver that drives the per-section palette
 * and nav highlighting.
 */

// Static definitions for every home section (hero is handled separately).
const HOME_SECTION_DEFS = {
  about:          { mountId: "about-mount",          cls: "about-section",          render: "renderAbout",         theme: "home",       nav: "#/about",          extra: "" },
  projects:       { mountId: "projects-mount",       cls: "projects-section",       render: "renderProjects",      theme: "projects",   nav: "#/projects",       extra: "" },
  skills:         { mountId: "skills-mount",         cls: "skills-section",         render: "renderSkillsMatrix",  theme: "skills",     nav: "#/skills",         extra: "position: relative;" },
  leadership:     { mountId: "leadership-mount",     cls: "leadership-section",     render: "renderLeadership",    theme: "leadership", nav: "#/leadership",     extra: "" },
  certifications: { mountId: "certifications-mount", cls: "certifications-section", render: "renderCertifications", theme: "certs",      nav: "#/certifications", extra: "" },
  contact:        { mountId: "contact-mount",        cls: "contact-section",        render: "renderContactPage",   theme: "home",       nav: "#/contact",        extra: "" },
};

const HOME_DEFAULT_ORDER = ["about", "projects", "skills", "leadership", "certifications", "contact"];

function getHomeSectionOrder() {
  const state = window.store.getState();
  const settings = state.siteSettings;
  let order;
  if (settings && Array.isArray(settings.sections) && settings.sections.length) {
    order = settings.sections
      .filter((s) => s && HOME_SECTION_DEFS[s.key] && s.visible !== false)
      .map((s) => s.key);
  }
  if (!order || !order.length) order = HOME_DEFAULT_ORDER.slice();
  return order;
}

function renderHome(mountEl) {
  if (!mountEl) return;

  const order = getHomeSectionOrder();

  const sectionMarkup = order
    .map((key) => {
      const def = HOME_SECTION_DEFS[key];
      const extra = def.extra ? def.extra + " " : "";
      return `<section class="${def.cls}" id="${def.mountId}" style="${extra}border-top: 1px solid var(--color-hairline-soft);"></section>`;
    })
    .join("\n");

  mountEl.innerHTML = `
    <section class="hero" id="hero-mount"></section>
    ${sectionMarkup}
  `;

  // Hero always renders first.
  renderHero(mountEl.querySelector("#hero-mount"));

  // Render the ordered/visible sections.
  order.forEach((key) => {
    const def = HOME_SECTION_DEFS[key];
    const fn = window[def.render];
    const el = mountEl.querySelector("#" + def.mountId);
    if (typeof fn === "function" && el) fn(el);
  });

  initSectionScrollObserver(order);
}

function initSectionScrollObserver(order) {
  if (!order) order = getHomeSectionOrder();

  const ids = ["hero-mount", ...order.map((k) => HOME_SECTION_DEFS[k].mountId)];
  const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);

  const themeMap = { "hero-mount": "home" };
  const navMap = { "hero-mount": "#/" };
  order.forEach((k) => {
    const def = HOME_SECTION_DEFS[k];
    themeMap[def.mountId] = def.theme;
    navMap[def.mountId] = def.nav;
  });

  const observerOptions = {
    root: null,
    rootMargin: "-25% 0px -35% 0px", // triggers theme change when section occupies mid viewport
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        const theme = themeMap[id];
        if (theme) {
          document.body.setAttribute("data-theme", theme);
        }
        const navHash = navMap[id];
        if (navHash && window.router && window.router.updateHeaderLinks) {
          window.router.updateHeaderLinks(navHash);
        }
      }
    });
  }, observerOptions);

  sections.forEach((sec) => observer.observe(sec));

  // Expose observer globally so it can be disconnected by the router
  window.homeSectionObserver = observer;
}
