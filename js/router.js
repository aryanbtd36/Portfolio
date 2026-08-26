/**
 * PORTFOLIO ROUTER
 * Client-side hash-based router implementing modular section themes,
 * transitions, active navbar selections, and dynamic detail subpage routing.
 */
(function() {
  // Global viewport mount point
  let viewport = null;

  const routes = [
    { pattern: /^#\/$/, theme: "home", render: (el) => renderHome(el) },
    { pattern: /^#\/about$/, theme: "home", render: (el) => renderAbout(el) },
    { pattern: patternHelper("#/projects"), theme: "projects", render: (el) => renderProjects(el) },
    { pattern: /^#\/projects\/([a-zA-Z0-9\-]+)$/, theme: "projects", render: (el, matches) => renderProjectDetail(el, matches[1]) },
    { pattern: patternHelper("#/skills"), theme: "skills", render: (el) => renderSkillsMatrix(el) },
    { pattern: patternHelper("#/leadership"), theme: "leadership", render: (el) => renderLeadership(el) },
    { pattern: /^#\/leadership\/([a-zA-Z0-9\-]+)$/, theme: "leadership", render: (el, matches) => renderLeadershipStory(el, matches[1]) },
    { pattern: patternHelper("#/certifications"), theme: "certs", render: (el) => renderCertifications(el) },
    { pattern: /^#\/certifications\/([a-zA-Z0-9\-]+)$/, theme: "certs", render: (el, matches) => renderCertificationsDetail(el, matches[1]) },
    { pattern: patternHelper("#/contact"), theme: "home", render: (el) => renderContactPage(el) }
  ];

  function patternHelper(exactHash) {
    const escaped = exactHash.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    return new RegExp(`^${escaped}$`);
  }

  function handleRouteChange(forceRerender) {
    if (!viewport) {
      viewport = document.getElementById("app-viewport");
    }
    if (!viewport) return;

    const hash = window.location.hash || "#/";

    // Clear background canvas loop from skills matrix if navigating away
    if (window.skillsParticleLoop) {
      cancelAnimationFrame(window.skillsParticleLoop);
      window.skillsParticleLoop = null;
    }

    // Disconnect scroll observer when navigating
    if (window.homeSectionObserver) {
      window.homeSectionObserver.disconnect();
      window.homeSectionObserver = null;
    }

    // Map section routes to element IDs on the home page
    const homeSectionsMap = {
      "#/": "hero-mount",
      "#/about": "about-mount",
      "#/projects": "projects-mount",
      "#/skills": "skills-mount",
      "#/leadership": "leadership-mount",
      "#/certifications": "certifications-mount",
      "#/contact": "contact-mount"
    };

    const isHomeRoute = hash in homeSectionsMap;

    if (isHomeRoute) {
      const targetId = homeSectionsMap[hash];
      const isHomeAlreadyRendered = document.getElementById("hero-mount") !== null;

      if (isHomeAlreadyRendered && !forceRerender) {
        // Smoothly scroll to the target section on the same page
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        updateHeaderLinks(hash);
        if (window.initScrollReveal) window.initScrollReveal();
      } else if (forceRerender && isHomeAlreadyRendered) {
        // In-place refresh of home content without jarring full exit animation
        document.body.setAttribute("data-theme", "home");
        renderHome(viewport);
        updateHeaderLinks(hash);
        if (window.initScrollReveal) window.initScrollReveal();
      } else {
        // Render the entire Home showcase
        viewport.classList.add("page-exit");

        setTimeout(() => {
          document.body.setAttribute("data-theme", "home");
          
          // Render Home page (which renders all sections in sequence)
          renderHome(viewport);

          updateHeaderLinks(hash);
          if (window.initScrollReveal) window.initScrollReveal();

          // Scroll immediately to target section
          const targetEl = document.getElementById(targetId);
          if (targetEl) {
            setTimeout(() => {
              targetEl.scrollIntoView({ behavior: "auto", block: "start" });
            }, 50);
          } else {
            window.scrollTo(0, 0);
          }

          viewport.classList.remove("page-exit");
          viewport.classList.add("page-enter");

          setTimeout(() => {
            viewport.classList.remove("page-enter");
          }, 300);
        }, 150);
      }
    } else {
      // Subpage rendering (e.g. details, stories)
      let matched = false;

      for (const route of routes) {
        // Skip home section matches in standard routing loop
        if (route.pattern.test("#/") || route.pattern.test("#/about") || route.pattern.test("#/projects") || route.pattern.test("#/skills") || route.pattern.test("#/leadership") || route.pattern.test("#/certifications") || route.pattern.test("#/contact")) {
          if (!route.pattern.toString().includes("leadership\\/([a-zA-Z0-9\\-]+)") && !route.pattern.toString().includes("certifications\\/([a-zA-Z0-9\\-]+)")) {
            continue;
          }
        }

        const matches = hash.match(route.pattern);
        if (matches) {
          matched = true;

          if (forceRerender) {
            document.body.setAttribute("data-theme", route.theme);
            route.render(viewport, matches);
            updateHeaderLinks(hash);
            if (window.initScrollReveal) window.initScrollReveal();
          } else {
            viewport.classList.add("page-exit");

            setTimeout(() => {
              document.body.setAttribute("data-theme", route.theme);

              // Invoke subpage component renderer
              route.render(viewport, matches);

              updateHeaderLinks(hash);
              window.scrollTo(0, 0);
              if (window.initScrollReveal) window.initScrollReveal();

              viewport.classList.remove("page-exit");
              viewport.classList.add("page-enter");

              setTimeout(() => {
                viewport.classList.remove("page-enter");
              }, 300);
            }, 150);
          }

          break;
        }
      }

      if (!matched) {
        window.location.hash = "#/";
      }
    }
  }

  // Highlights navbar items and mobile drawers matching hash route
  function updateHeaderLinks(activeHash) {
    const anchors = document.querySelectorAll(".header__links a, .mobile-nav__list a");
    anchors.forEach(a => {
      const href = a.getAttribute("href");
      if (href === activeHash || (activeHash.startsWith(href) && href !== "#/")) {
        a.classList.add("is-active");
      } else {
        a.classList.remove("is-active");
      }
    });
  }

  // Wires hash listeners
  window.addEventListener("hashchange", () => handleRouteChange(false));

  window.router = {
    init() {
      viewport = document.getElementById("app-viewport");
      handleRouteChange(false);
    },
    triggerUpdate() {
      // Force refresh current view when store state changes
      handleRouteChange(true);
    },
    updateHeaderLinks(activeHash) {
      updateHeaderLinks(activeHash);
    }
  };
})();
