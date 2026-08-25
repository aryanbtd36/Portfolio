/**
 * ABOUT ME VIEW COMPONENT
 * Editorial layout: a large personal introduction with strong paragraph
 * hierarchy on the left, and a meaningful "What I Work On" list on the right.
 * No arbitrary space-filling tiles — every element is real content pulled
 * from the store (heading, lead, body, education, work areas, résumé).
 */
function renderAbout(mountEl) {
  const { about, education, resume } = window.store.getState();
  if (!mountEl) return;

  const eduPrimary = education && education[0] ? education[0] : null;
  const heading = about && about.heading ? about.heading : "About Me";
  const lead =
    about && about.lead ? about.lead :
    about && about.narrative ? about.narrative : "";
  const body = about && about.body ? about.body : "";
  const areas = about && about.workAreas && about.workAreas.length ? about.workAreas : [];
  const resumeUrl = resume && resume.activeUrl ? resume.activeUrl : "";
  const resumeLabel = resume && resume.label ? resume.label : "Download Résumé";

  const bodyHtml = body ? `<p class="about-body">${body}</p>` : "";

  const eduHtml = eduPrimary ? `
    <p class="about-current">
      <span class="about-current__label">Currently</span>
      ${eduPrimary.degree} — ${eduPrimary.institution} &middot; ${eduPrimary.duration}
    </p>
  ` : "";

  const areasHtml = areas.length ? `
    <aside class="about-focus" aria-label="What I work on">
      <span class="about-focus__label">What I Work On</span>
      <ul class="about-focus__list">
        ${areas.map((a, i) => `
          <li class="about-focus__item" style="--accent: ${i % 2 === 0 ? "var(--color-red)" : "var(--color-blue)"};">
            <span class="about-focus__idx">${String(i + 1).padStart(2, "0")}</span>
            <span class="about-focus__name">${a}</span>
          </li>
        `).join("")}
      </ul>
    </aside>
  ` : "";

  const resumeBtn = resumeUrl ? `
    <a href="${resumeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary about-cta__btn">
      ${resumeLabel}
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle;">
        <path d="M7 17L17 7M17 7H8M17 7v9"/>
      </svg>
    </a>
  ` : `
    <button class="btn btn--disabled about-cta__btn" disabled title="Résumé will be available soon">
      ${resumeLabel} (soon)
    </button>
  `;

  mountEl.innerHTML = `
    <div class="section-shell">
      <header class="section-head" data-index="01">
        <h2 class="section-head__title">${heading}</h2>
      </header>

      <div class="about-editorial" data-reveal>
        <div class="about-narrative">
          <p class="about-lead">${lead}</p>
          ${bodyHtml}
          ${eduHtml}
          <div class="about-cta">${resumeBtn}</div>
        </div>
        ${areasHtml}
      </div>
    </div>
  `;
}
