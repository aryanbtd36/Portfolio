/**
 * HEADER COMPONENT
 * Renders the sticky top navigation bar (desktop nav links, mobile hamburger panel)
 * and hooks up click handlers. Reads state dynamically from the reactive store.
 */
function renderHeader(mountEl) {
  const { brand, nav } = window.store.getState();
  if (!mountEl) return;

  mountEl.innerHTML = `
    <div class="container header__inner">
      <div class="header__logo-slot" aria-hidden="true" style="font-family: var(--font-sans); font-weight: 800; color: #fff; font-size: var(--fs-md); letter-spacing: 0.05em;">
        ${brand.logoText}
      </div>

      <div class="header__nav">
        <ul class="header__links">
          ${nav.links
            .filter((link) => link.visible !== false)
            .map((link) => `<li><a href="${link.href}">${link.label}</a></li>`)
            .join("")}
        </ul>

        <div class="header__actions">
          <a href="${nav.ctaHref}" class="btn btn--cta">${nav.ctaLabel}</a>
          <button
            class="hamburger"
            id="hamburger-toggle"
            aria-label="Toggle menu"
            aria-expanded="false"
            aria-controls="mobile-nav"
          >
            <span class="hamburger__bar"></span>
            <span class="hamburger__bar"></span>
            <span class="hamburger__bar"></span>
          </button>
        </div>
      </div>
    </div>
  `;

  // Remove existing mobile-nav to avoid duplicates on re-render
  const existingMobileNav = document.getElementById("mobile-nav");
  if (existingMobileNav) {
    existingMobileNav.remove();
  }

  // Create mobile nav panel overlay
  const mobileNav = document.createElement("nav");
  mobileNav.className = "mobile-nav";
  mobileNav.id = "mobile-nav";
  mobileNav.innerHTML = `
    <ul class="mobile-nav__list">
      ${nav.links
        .filter((link) => link.visible !== false)
        .map((link) => `<li><a href="${link.href}">${link.label}</a></li>`)
        .join("")}
      <li><a href="${nav.ctaHref}">${nav.ctaLabel}</a></li>
    </ul>
  `;
  document.body.appendChild(mobileNav);

  initMobileNav(mountEl.querySelector("#hamburger-toggle"), mobileNav);
}

function initMobileNav(toggleBtn, panel) {
  const close = () => {
    panel.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    panel.classList.add("is-open");
    toggleBtn.setAttribute("aria-expanded", "true");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = panel.classList.contains("is-open");
    isOpen ? close() : open();
  });

  panel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", close);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      close();
      toggleBtn.focus();
    }
  });
}
