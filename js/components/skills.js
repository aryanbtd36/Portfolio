/**
 * SKILLS COMPONENT
 * Renders the Technical Skills Matrix with structured category cards.
 */
function renderSkillsMatrix(mountEl) {
  const { skills } = window.store.getState();
  if (!mountEl) return;

  const categories = Object.keys(skills);

  mountEl.innerHTML = `
    <div class="section-shell">
      <header class="section-head" data-index="03">
        <h2 class="section-head__title">Technical Skills</h2>
      </header>

      <div class="skills-matrix-wrap">
        <div class="skills-grid" data-reveal>
          ${categories.map(cat => {
            const list = skills[cat];
            return `
              <div class="skill-category-card card">
                <h3 class="skill-category-title">${cat}</h3>
                <div class="skill-chips-wrap">
                  ${list.map(s => `
                    <span class="skill-chip">${s}</span>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}
