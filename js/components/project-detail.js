/**
 * PROJECT DETAIL (CASE STUDY) VIEW COMPONENT
 * -------------------------------------------------------------------------
 * Full case-study page for a single project, reached at #/projects/:id.
 * Every field is optional and rendered only when present, so a lightly
 * filled project still looks intentional. Images are capped at 10 (the CMS
 * and the server-side trigger enforce the same limit).
 */
function renderProjectDetail(mountEl, projectId) {
  const { projects } = window.store.getState();
  if (!mountEl) return;

  const project = (projects || []).find((p) => p.id === projectId);
  if (!project) {
    mountEl.innerHTML = `
      <div class="container" style="padding-block: var(--space-7);">
        <a href="#/projects" class="btn btn--secondary btn--sm" style="margin-bottom: var(--space-4);">&larr; BACK TO PROJECTS</a>
        <p class="term-error">Project not found: '${escapeAttr(projectId)}'</p>
      </div>`;
    return;
  }

  // ---- Normalize data ---------------------------------------------------
  const images = (project.images || [])
    .map((x) => (typeof x === "string" ? { url: x, caption: "" } : x))
    .filter((x) => x && x.url)
    .slice(0, 10);

  const stack = (project.stack && project.stack.length ? project.stack : project.tags) || [];
  const features = project.features || [];

  const statusColor =
    /progress|wip|ongoing/i.test(project.status || "") ? "#0066FF" :
    /complete|done|shipped|live/i.test(project.status || "") ? "#27c93f" :
    "#E8B84B";

  // ---- Meta chips -------------------------------------------------------
  const metaChips = [
    project.category && { label: project.category, color: "#0066FF" },
    project.year && { label: project.year, color: "var(--color-text-muted)" },
    project.status && { label: project.status, color: statusColor },
    project.featured && { label: "Featured", color: "#E62429" },
  ]
    .filter(Boolean)
    .map(
      (c) => `<span style="font-family: var(--font-sans); font-size: var(--fs-2xs); font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: ${c.color}; border: 1px solid currentColor; padding: 3px 9px; border-radius: 999px; opacity: 0.9;">${escapeHtmlPD(c.label)}</span>`
    )
    .join("");

  // ---- Action buttons ---------------------------------------------------
  const actions = [];
  const gh = (project.githubUrl || project.github || "").trim();
  const demo = (project.liveUrl || project.demo || "").trim();

  if (gh && gh !== "#") {
    actions.push(`
      <a href="${gh}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="vertical-align: middle; margin-right: 6px;"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.161 22 16.418 22 12c0-5.523-4.523-10-10-10z"/></svg>
        GITHUB ↗
      </a>`);
  }
  if (demo && demo !== "#") {
    actions.push(`
      <a href="${demo}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">
        LIVE DEMO ↗
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle; margin-left: 6px;"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg>
      </a>`);
  }

  // ---- Gallery ----------------------------------------------------------
  const galleryHtml = images.length
    ? `
      <section class="pd-block" data-reveal style="margin-top: var(--space-6);">
        <h3 class="pd-h">Gallery</h3>
        <div class="pd-gallery" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: var(--space-3);">
          ${images
            .map(
              (img, i) => `
            <button type="button" class="pd-shot" data-idx="${i}" style="display: block; padding: 0; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); overflow: hidden; background: var(--color-surface); cursor: zoom-in; aspect-ratio: 16 / 10;">
              <img src="${img.url}" alt="${escapeAttr(img.caption || project.title + " screenshot " + (i + 1))}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none'; this.parentElement.classList.add('pd-shot--broken');" />
            </button>`
            )
            .join("")}
        </div>
      </section>`
    : "";

  // ---- Prose sections ---------------------------------------------------
  const proseBlock = (title, body) =>
    body
      ? `<section class="pd-block" data-reveal><h3 class="pd-h">${title}</h3><p class="pd-p">${escapeHtmlPD(body)}</p></section>`
      : "";

  const featuresBlock = features.length
    ? `
      <section class="pd-block" data-reveal>
        <h3 class="pd-h">Key Features</h3>
        <ul class="pd-feature-list">
          ${features
            .map(
              (f) =>
                `<li class="pd-feature"><span class="pd-feature__mark" aria-hidden="true"></span><span>${escapeHtmlPD(f)}</span></li>`
            )
            .join("")}
        </ul>
      </section>`
    : "";

  const stackBlock = stack.length
    ? `
      <section class="pd-block" data-reveal>
        <h3 class="pd-h">Tech Stack</h3>
        <div class="pd-chips">
          ${stack.map((s) => `<span class="pd-chip">${escapeHtmlPD(s)}</span>`).join("")}
        </div>
      </section>`
    : "";

  // ---- Compose ----------------------------------------------------------
  mountEl.innerHTML = `
    <style>
      .pd-wrap { max-width: 980px; margin-inline: auto; padding-block: var(--space-6) var(--space-8); }
      .pd-hero { border-bottom: 1px solid var(--color-hairline); padding-bottom: var(--space-5); }
      .pd-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: var(--space-3); }
      .pd-title { font-family: var(--font-sans); font-weight: 700; color: #fff; font-size: var(--fs-3xl); line-height: 1.08; letter-spacing: -0.01em; margin: 0; }
      .pd-role { font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-faint); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; margin-top: var(--space-3); }
      .pd-lead { font-family: var(--font-sans); font-size: var(--fs-lg); color: var(--color-text); line-height: 1.6; margin-top: var(--space-3); max-width: 68ch; }
      .pd-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-4); }
      .pd-block { margin-top: var(--space-5); }
      .pd-h { font-family: var(--font-sans); font-size: var(--fs-2xs); color: #E62429; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: var(--space-2); }
      .pd-p { font-family: var(--font-sans); font-size: var(--fs-base); color: var(--color-text-muted); line-height: 1.75; max-width: 72ch; }
      .pd-feature-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-2) var(--space-4); }
      .pd-feature { display: flex; gap: 12px; align-items: flex-start; font-family: var(--font-sans); font-size: var(--fs-sm); color: var(--color-text); line-height: 1.5; }
      .pd-feature__mark { flex: none; width: 7px; height: 7px; margin-top: 7px; border-radius: 2px; background: linear-gradient(135deg, #0066FF, #E62429); }
      .pd-chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .pd-chip { font-family: var(--font-mono); font-size: var(--fs-2xs); color: var(--color-text); background: rgba(255,255,255,0.03); border: 1px solid var(--color-hairline); padding: 5px 11px; border-radius: var(--radius-sm); }
      .pd-shot--broken { display: flex; align-items: center; justify-content: center; }
      .pd-shot--broken::after { content: "Image unavailable"; font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint); }
      .pd-shot { transition: transform var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out); }
      .pd-shot:hover { transform: translateY(-3px); border-color: rgba(0,102,255,0.4); }
      @media (max-width: 720px) { .pd-title { font-size: var(--fs-2xl); } }
    </style>

    <div class="container pd-wrap">
      <a href="#/projects" class="btn btn--secondary btn--sm" style="margin-bottom: var(--space-4);">&larr; BACK TO PROJECTS</a>

      <header class="pd-hero" data-reveal>
        <div class="pd-meta">${metaChips}</div>
        <h1 class="pd-title">${escapeHtmlPD(project.title)}</h1>
        ${project.role || project.duration ? `<div class="pd-role">${[project.role, project.duration].filter(Boolean).map(escapeHtmlPD).join(" &nbsp;·&nbsp; ")}</div>` : ""}
        ${project.description ? `<p class="pd-lead">${escapeHtmlPD(project.description)}</p>` : ""}
        ${actions.length ? `<div class="pd-actions">${actions.join("")}</div>` : ""}
      </header>

      ${galleryHtml}
      ${proseBlock("Overview", project.overview)}
      ${proseBlock("The Problem", project.problem)}
      ${proseBlock("The Solution", project.solution)}
      ${featuresBlock}
      ${proseBlock("Architecture", project.architecture)}
      ${stackBlock}
      ${proseBlock("Challenges", project.challenges)}
      ${proseBlock("Results", project.results)}
      ${proseBlock("My Contribution", project.contribution)}
    </div>
  `;

  // ---- Lightbox for gallery images -------------------------------------
  mountEl.querySelectorAll(".pd-shot").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      const img = images[idx];
      if (img) openImageLightbox(img.url, img.caption);
    });
  });

  function openImageLightbox(url, caption) {
    const lb = document.createElement("div");
    lb.className = "lightbox-modal";
    lb.style.cssText =
      "position: fixed; inset: 0; background: rgba(4,5,7,0.95); z-index: 300; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s ease-out; padding: var(--space-4);";
    lb.innerHTML = `
      <div class="lightbox-backdrop" style="position: absolute; inset: 0;"></div>
      <div style="position: relative; z-index: 10; max-width: min(1000px, 94vw); max-height: 88vh; display: flex; flex-direction: column; align-items: center;">
        <button class="lightbox-close" aria-label="Close" style="position: absolute; top: -42px; right: 0; font-size: 2.2rem; color: #fff; background: none; border: none; cursor: pointer;">&times;</button>
        <img src="${url}" alt="${escapeAttr(caption || "")}" style="max-width: 100%; max-height: 82vh; object-fit: contain; border-radius: var(--radius-md); box-shadow: 0 24px 60px rgba(0,0,0,0.8);" />
        ${caption ? `<p style="font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-muted); margin-top: var(--space-2); text-align: center;">${escapeHtmlPD(caption)}</p>` : ""}
      </div>`;
    document.body.appendChild(lb);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => (lb.style.opacity = "1"));

    const close = () => {
      lb.style.opacity = "0";
      setTimeout(() => {
        lb.remove();
        document.body.style.overflow = "";
      }, 200);
    };
    lb.querySelector(".lightbox-close").addEventListener("click", close);
    lb.querySelector(".lightbox-backdrop").addEventListener("click", close);
    document.addEventListener("keydown", function onEsc(e) {
      if (e.key === "Escape") {
        close();
        document.removeEventListener("keydown", onEsc);
      }
    });
  }

  function escapeHtmlPD(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }
  function escapeAttr(text) {
    return escapeHtmlPD(text).replace(/"/g, "&quot;");
  }
}
