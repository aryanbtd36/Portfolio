/**
 * PROJECTS COMPONENT
 * Renders cinematic case-studies for bone fracture YOLO detection and architectural blueprint map platforms.
 */
function renderProjects(mountEl) {
  const allProjects = window.store.getState().projects || [];
  if (!mountEl) return;

  // Only show published projects, ordered by the CMS `order` field.
  const projects = allProjects
    .filter((p) => p.published !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  mountEl.innerHTML = `
    <div class="section-shell">
      <header class="section-head" data-index="02">
        <h2 class="section-head__title">Projects</h2>
      </header>

      <div class="projects-grid" data-reveal>
        ${projects.map((project, index) => {
          const tagsHtml = project.tags.map(t => `<span class="project-tag">${t}</span>`).join('');

          // Visual Background Overlays representing Computer Vision & Systems Architecture
          let visualOverlay = '';
          if (project.id === 'bone-fracture') {
            visualOverlay = `
              <div class="project-card__visual" style="position: absolute; inset: 0; pointer-events: none; overflow: hidden; opacity: 0.18; z-index: 1;">
                <div style="position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: #0066FF; animation: scanAnimation 4s linear infinite;"></div>
                <div style="position: absolute; inset: 0; background-image: linear-gradient(rgba(0,102,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,102,255,0.05) 1px, transparent 1px); background-size: 20px 20px;"></div>
                <div style="position: absolute; top: 48%; left: 45%; width: 44%; height: 35%; border: 1.5px dashed #E62429; border-radius: 2px;">
                  <span style="position: absolute; top: -14px; left: 4px; white-space: nowrap; font-family: var(--font-mono); font-size: 8px; color: #E62429; font-weight: 700; letter-spacing: 0.04em; background: #0c0c12; padding-inline: 4px;">[ YOLOv8/v11 : Fracture Detected ]</span>
                </div>
              </div>
            `;
          } else if (project.id === 'aura-estate') {
            visualOverlay = `
              <div class="project-card__visual" style="position: absolute; inset: 0; pointer-events: none; overflow: hidden; opacity: 0.14; z-index: 1;">
                <div style="position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 15px 15px;"></div>
                <div style="position: absolute; top: 50%; left: 50%; width: 150px; height: 150px; border: 1px solid rgba(0,102,255,0.15); border-radius: 50%; transform: translate(-50%, -50%);"></div>
                <div style="position: absolute; top: 50%; left: 50%; width: 210px; height: 210px; border: 1px dashed rgba(255,255,255,0.05); border-radius: 50%; transform: translate(-50%, -50%);"></div>
                <div style="position: absolute; top: 50%; left: 0; width: 100%; height: 1px; background: rgba(0,102,255,0.15);"></div>
                <span style="position: absolute; bottom: 8px; right: 8px; font-family: var(--font-mono); font-size: 8px; color: var(--color-text-faint); letter-spacing: 0.08em; text-transform: uppercase;">Full-Stack Platform</span>
              </div>
            `;
          }

          return `
            <div class="project-card card" style="position: relative; overflow: hidden;">
              ${visualOverlay}
              <div class="project-card__content" style="position: relative; z-index: 2;">
                <div>
                  <div class="project-card__header">
                    <a href="#/projects/${project.id}" style="text-decoration: none; color: inherit;">
                      <h3 class="project-card__title" style="font-family: var(--font-sans); font-weight: 700; color: #fff; font-size: var(--fs-xl); margin-top: 0;">${project.title}</h3>
                    </a>
                    <div class="project-card__tags" style="margin-top: var(--space-2);">${tagsHtml}</div>
                  </div>
                  <p class="project-card__desc" style="margin-top: var(--space-3); font-family: var(--font-sans); color: var(--color-text-muted); font-size: var(--fs-sm); line-height: 1.6;">${project.description}</p>
                </div>

                <div style="margin-top: var(--space-4);">
                  <div class="project-card__actions">
                    <a href="#/projects/${project.id}" class="btn btn--primary btn--sm">
                      CASE STUDY
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle; margin-left: 4px;">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </a>
                    ${(project.githubUrl || project.github) && (project.githubUrl || project.github).trim() && (project.githubUrl || project.github) !== '#' ? `
                      <a href="${project.githubUrl || project.github}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="vertical-align: middle; margin-right: 6px;">
                          <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.161 22 16.418 22 12c0-5.523-4.523-10-10-10z"/>
                        </svg>
                        GITHUB ↗
                      </a>
                    ` : ''}
                    ${(project.liveUrl || project.demo) && (project.liveUrl || project.demo).trim() && (project.liveUrl || project.demo) !== '#' ? `
                      <a href="${project.liveUrl || project.demo}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">
                        LIVE DEMO ↗
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle; margin-left: 4px;">
                          <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                      </a>
                    ` : ''}
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Bind spotlight coord mouse tracking and 3D Magnetic Tilt
  const cards = mountEl.querySelectorAll('.project-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      // 3D Magnetic Tilt
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (centerY - y) / centerY * 8; // rotate up to 8 degrees on X
      const rotateY = (x - centerX) / centerX * 8; // rotate up to 8 degrees on Y
      card.style.transform = `perspective(1000px) translateY(-4px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) translateY(0) rotateX(0) rotateY(0)';
    });
  });
}
