/**
 * CERTIFICATIONS COMPONENT
 * Renders the certifications grid with cinematic Spider-Verse styling.
 * Clicking a card navigates to the verification detail page.
 */
function renderCertifications(mountEl) {
  if (!mountEl) return;

  // Only show published certifications, ordered by the CMS `order` field.
  const certifications = (window.store.getState().certifications || [])
    .filter((cert) => cert.published !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (!certifications || certifications.length === 0) {
    mountEl.innerHTML = "";
    return;
  }

  mountEl.innerHTML = `
    <div class="section-shell">
      <header class="section-head" data-index="05">
        <h2 class="section-head__title">Certifications</h2>
      </header>

      <div class="certs-grid" data-reveal>
        ${certifications.map(cert => `
          <a href="#/certifications/${cert.id}" class="cert-card-link" style="display: block; text-decoration: none; color: inherit;">
            <div class="cert-card card" style="position: relative; overflow: hidden;">
              <div class="cert-shimmer" style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(232,184,75,0) 0%, rgba(232,184,75,0.16) 35%, rgba(230,36,41,0.16) 65%, rgba(230,36,41,0) 100%); transform: translateX(-100%); pointer-events: none; transition: transform 0.6s ease;"></div>

              <div class="cert-card__top" style="margin-bottom: var(--space-2);">
                <span class="cert-card__date">${cert.date}</span>
                <span class="cert-card__badge" style="color: var(--color-holo-gold); font-family: var(--font-sans); font-weight: 700; font-size: var(--fs-2xs); letter-spacing: 0.05em;">VERIFIED</span>
              </div>
              
              <h3 class="cert-card__title" style="font-family: var(--font-sans); font-size: var(--fs-base); font-weight: 700; color: #fff; line-height: 1.4; margin-top: 0;">${cert.title}</h3>
              
              <div class="cert-card__info" style="margin-block: var(--space-3); border-top: 1px solid rgba(255,255,255,0.05); padding-top: var(--space-2);">
                <div class="cert-card__info-row" style="display: flex; justify-content: space-between; font-size: var(--fs-xs);">
                  <span class="cert-card__label" style="font-family: var(--font-sans); color: var(--color-text-faint); font-weight: 600;">ISSUER:</span>
                  <span class="cert-card__val" style="font-family: var(--font-sans); color: #fff; font-weight: 600;">${cert.issuer}</span>
                </div>
              </div>
              
              <div style="display: flex; align-items: center; gap: 6px; font-family: var(--font-sans); font-size: var(--fs-xs); color: #E62429; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-top: var(--space-2);">
                ${(cert.verifyUrl || cert.verificationUrl) ? 'Verify Credential ↗' : 'View Credential'}
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle;">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </div>
            </div>
          </a>
        `).join('')}
      </div>
    </div>
  `;

  // Apply holographic shimmer moving transition on mouse move
  const cards = mountEl.querySelectorAll('.cert-card');
  cards.forEach(card => {
    const shimmer = card.querySelector('.cert-shimmer');
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const pctX = (e.clientX - rect.left) / rect.width * 200 - 100;
      if (shimmer) {
        shimmer.style.transform = `translateX(${pctX}%)`;
      }
    });
    card.addEventListener('mouseleave', () => {
      if (shimmer) {
        shimmer.style.transform = `translateX(-100%)`;
      }
    });
  });
}
