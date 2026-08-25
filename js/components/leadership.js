/**
 * LEADERSHIP COMPONENT
 * Renders the Leadership & Experience vertical timeline.
 * Clicking a card routes to the dedicated story subpage (#/leadership/:roleId).
 */
function renderLeadership(mountEl) {
  if (!mountEl) return;

  // Only show published roles, ordered by the CMS `order` field.
  const leadership = (window.store.getState().leadership || [])
    .filter((item) => item.published !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  mountEl.innerHTML = `
    <div class="section-shell">
      <header class="section-head" data-index="04">
        <h2 class="section-head__title">Leadership &amp; Experience</h2>
      </header>

      <div class="timeline-wrap">
        <div class="timeline-line"></div>
        <div class="timeline-items">
          ${leadership.map((item, index) => {
            const side = index % 2 === 0 ? "is-left" : "is-right";
            const progressionHtml = item.roleProgression && item.roleProgression.length > 0 ? `
              <div class="timeline-progression" style="display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-block: var(--space-2); font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint);">
                <span style="color: #E62429; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-right: 4px;">JOURNEY:</span>
                ${item.roleProgression.map((step, sIdx) => `
                  <span class="prog-step-inline" style="color: #fff; font-weight: 600;">${step.role}</span>
                  ${sIdx < item.roleProgression.length - 1 ? `<span style="color: #0066FF; margin-inline: 6px; font-weight: 700;">&rarr;</span>` : ''}
                `).join('')}
              </div>
            ` : '';

            return `
              <div class="timeline-item ${side}">
                <div class="timeline-dot-wrap">
                  <div class="timeline-dot"></div>
                </div>
                <a href="#/leadership/${item.id}" class="timeline-card-link" style="display: block; width: 100%; text-decoration: none; color: inherit;">
                  <div class="timeline-card card" style="position: relative;">
                    <div class="timeline-meta" style="margin-bottom: var(--space-2);">
                      <span class="timeline-duration">${item.duration}</span>
                      <span class="timeline-org" style="color: #C9CDD4; font-family: var(--font-sans); font-weight: 700;">${item.organization}</span>
                    </div>
                    <h3 class="timeline-role" style="font-family: var(--font-sans); font-weight: 700; color: #fff; font-size: var(--fs-base); margin-top: 0;">${item.role}</h3>
                    
                    ${progressionHtml}
                    
                    <p class="timeline-desc" style="margin-top: var(--space-2); font-family: var(--font-sans); color: var(--color-text-muted); font-size: var(--fs-sm); line-height: 1.6;">${item.description}</p>
                    
                    <div style="display: flex; align-items: center; gap: 6px; font-family: var(--font-sans); font-size: var(--fs-xs); color: #0066FF; margin-top: var(--space-3); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">
                      Explore Journey
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle;">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>
                </a>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}
