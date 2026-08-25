/**
 * LEADERSHIP / ROLE STORY VIEW COMPONENT
 * -------------------------------------------------------------------------
 * Rich case-study page for a single leadership role (#/leadership/:id):
 *   - narrative, responsibilities, achievements, skills developed
 *   - role progression track
 *   - a cinematic photo collage (max 6 real images, with graceful fallback)
 *   - typed official documents (Promotion / Appreciation / Offer / ...)
 *   - optional lazy, muted, autoplaying videos
 *
 * Backwards compatible: still reads legacy `document` (singular) if the new
 * `documents` array is absent.
 */
function renderLeadershipStory(mountEl, roleId) {
  const { leadership } = window.store.getState();
  if (!mountEl) return;

  const item = (leadership || []).find((l) => l.id === roleId);
  if (!item) {
    mountEl.innerHTML = `
      <div class="container" style="padding-block: var(--space-7);">
        <a href="#/leadership" class="btn btn--secondary btn--sm" style="margin-bottom: var(--space-4);">&larr; BACK TO LEADERSHIP</a>
        <p class="term-error">Leadership role not found: '${escLS(roleId)}'</p>
      </div>`;
    return;
  }

  // ---- Normalize --------------------------------------------------------
  const gallery = (item.gallery || [])
    .map((g) => (typeof g === "string" ? { url: g, caption: "" } : g))
    .filter((g) => g && g.url)
    .slice(0, 6); // role images capped at 6

  const documents = (
    item.documents && item.documents.length
      ? item.documents
      : item.document
      ? [item.document]
      : []
  ).filter((d) => d && (d.url || d.title));

  const videos = (item.videos || [])
    .map((v) => (typeof v === "string" ? { url: v, caption: "" } : v))
    .filter((v) => v && v.url);

  const responsibilities = item.responsibilities || [];
  const achievements = item.achievements || [];
  const skillsDeveloped = item.skillsDeveloped || [];

  // ---- Right rail: progression + skills ---------------------------------
  const progressionHtml = item.roleProgression && item.roleProgression.length
    ? `
      <div class="ls-rail-block">
        <h4 class="ls-h">Role Progression</h4>
        <div style="display: flex; flex-direction: column; gap: var(--space-2);">
          ${item.roleProgression
            .map(
              (step, idx) => `
            <div style="display: flex; align-items: center; gap: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-hairline); padding: var(--space-2) var(--space-3); border-radius: var(--radius-sm);">
              <span style="font-family: var(--font-sans); font-size: var(--fs-xs); font-weight: 700; color: #0066FF;">${String(idx + 1).padStart(2, "0")}</span>
              <div style="display: flex; flex-direction: column;">
                <span style="font-family: var(--font-sans); font-size: var(--fs-sm); font-weight: 700; color: #fff;">${escLS(step.role)}</span>
                <span style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-muted);">${escLS(step.duration)}</span>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>`
    : "";

  const skillsHtml = skillsDeveloped.length
    ? `
      <div class="ls-rail-block">
        <h4 class="ls-h">Skills Developed</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${skillsDeveloped
            .map(
              (s) =>
                `<span style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text); background: rgba(255,255,255,0.03); border: 1px solid var(--color-hairline); padding: 5px 11px; border-radius: var(--radius-sm);">${escLS(s)}</span>`
            )
            .join("")}
        </div>
      </div>`
    : "";

  // ---- Left column: narrative + lists -----------------------------------
  const listBlock = (title, arr) =>
    arr.length
      ? `
      <div class="ls-block">
        <h4 class="ls-h">${title}</h4>
        <ul class="ls-list">
          ${arr.map((x) => `<li class="ls-list__item"><span class="ls-list__mark" aria-hidden="true"></span><span>${escLS(x)}</span></li>`).join("")}
        </ul>
      </div>`
      : "";

  // ---- Photo collage (real images, graceful fallback) -------------------
  const galleryHtml = gallery.length
    ? `
      <div class="ls-block">
        <h4 class="ls-h">Gallery</h4>
        <div class="ls-collage" data-count="${gallery.length}">
          ${gallery
            .map(
              (img, idx) => `
            <button type="button" class="ls-shot" data-idx="${idx}" style="cursor: zoom-in;">
              <img src="${img.url}" alt="${escAttrLS(img.caption || "Event photo " + (idx + 1))}" loading="lazy" onerror="this.parentElement.classList.add('ls-shot--broken'); this.remove();" />
              ${img.caption ? `<span class="ls-shot__cap">${escLS(img.caption)}</span>` : ""}
            </button>`
            )
            .join("")}
        </div>
      </div>`
    : "";

  // ---- Typed documents --------------------------------------------------
  const docTypeColor = (type) => {
    const t = (type || "").toLowerCase();
    if (t.includes("promotion")) return "#27c93f";
    if (t.includes("appreciation")) return "#E8B84B";
    if (t.includes("offer")) return "#0066FF";
    if (t.includes("recruit")) return "#3385FF";
    if (t.includes("resign")) return "#E62429";
    return "var(--color-text-muted)";
  };

  const documentsHtml = documents.length
    ? `
      <div class="ls-block">
        <h4 class="ls-h">Official Documents</h4>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--space-3);">
          ${documents
            .map((doc, idx) => {
              const color = docTypeColor(doc.type);
              return `
            <button type="button" class="ls-doc" data-doc-idx="${idx}" style="text-align: left; background: var(--color-surface); border: 1px solid var(--color-hairline); border-radius: var(--radius-md); padding: var(--space-3); cursor: pointer; display: flex; flex-direction: column; gap: 8px; transition: border-color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out);">
              <span style="align-self: flex-start; font-family: var(--font-sans); font-size: 0.55rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: ${color}; border: 1px solid currentColor; padding: 2px 7px; border-radius: 999px;">${escLS(doc.type || "Document")}</span>
              <span style="font-family: var(--font-sans); font-size: var(--fs-sm); font-weight: 700; color: #fff; line-height: 1.35;">${escLS(doc.title || "Untitled document")}</span>
              <span style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: #0066FF; font-weight: 700; letter-spacing: 0.04em;">VIEW DOCUMENT &rarr;</span>
            </button>`;
            })
            .join("")}
        </div>
      </div>`
    : "";

  // ---- Videos (lazy, muted, autoplay) -----------------------------------
  const videosHtml = videos.length
    ? `
      <div class="ls-block">
        <h4 class="ls-h">Video</h4>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: var(--space-3);">
          ${videos
            .map(
              (v) => `
            <figure style="margin: 0; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); overflow: hidden; background: #000;">
              <video class="ls-video" data-src="${v.url}" muted loop playsinline preload="none" style="width: 100%; display: block; aspect-ratio: 16 / 9; object-fit: cover; background: #000;"></video>
              ${v.caption ? `<figcaption style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-muted); padding: 8px var(--space-3);">${escLS(v.caption)}</figcaption>` : ""}
            </figure>`
            )
            .join("")}
        </div>
      </div>`
    : "";

  // ---- Compose ----------------------------------------------------------
  mountEl.innerHTML = `
    <style>
      .ls-wrap { padding-block: var(--space-6) var(--space-8); }
      .ls-grid { display: grid; grid-template-columns: 1.4fr 0.9fr; gap: var(--space-6); margin-top: var(--space-5); align-items: start; }
      .ls-h { font-family: var(--font-sans); font-size: var(--fs-2xs); color: #E62429; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: var(--space-2); }
      .ls-narrative { font-family: var(--font-sans); font-size: var(--fs-lg); color: var(--color-text); line-height: 1.7; }
      .ls-block { margin-top: var(--space-5); }
      .ls-rail { display: flex; flex-direction: column; gap: var(--space-5); position: sticky; top: 90px; }
      .ls-rail-block { }
      .ls-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
      .ls-list__item { display: flex; gap: 12px; align-items: flex-start; font-family: var(--font-sans); font-size: var(--fs-sm); color: var(--color-text); line-height: 1.55; }
      .ls-list__mark { flex: none; width: 7px; height: 7px; margin-top: 7px; border-radius: 2px; background: linear-gradient(135deg, #0066FF, #E62429); }
      .ls-collage { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
      .ls-collage[data-count="1"] { grid-template-columns: 1fr; }
      .ls-collage[data-count="2"] { grid-template-columns: repeat(2, 1fr); }
      .ls-shot { position: relative; padding: 0; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); overflow: hidden; background: linear-gradient(135deg, rgba(0,102,255,0.12), rgba(8,9,12,0.6)); aspect-ratio: 4 / 3; transition: transform var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out); }
      .ls-shot:hover { transform: translateY(-3px); border-color: rgba(0,102,255,0.45); }
      .ls-shot img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .ls-shot__cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 10px 8px; font-family: var(--font-sans); font-size: var(--fs-2xs); font-weight: 600; color: #fff; text-align: left; background: linear-gradient(transparent, rgba(0,0,0,0.75)); }
      .ls-shot--broken::after { content: "Photo unavailable"; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint); }
      .ls-doc:hover { border-color: rgba(0,102,255,0.45); transform: translateY(-2px); }
      @media (max-width: 860px) {
        .ls-grid { grid-template-columns: 1fr; gap: var(--space-5); }
        .ls-rail { position: static; }
        .ls-collage { grid-template-columns: repeat(2, 1fr); }
      }
    </style>

    <div class="container ls-wrap">
      <a href="#/leadership" class="btn btn--secondary btn--sm" style="margin-bottom: var(--space-4);">&larr; BACK TO LEADERSHIP</a>

      <header class="section-head">
        <span class="section-head__eyebrow">${escLS((item.organization || "").toUpperCase())}</span>
        <h2 class="section-head__title">${escLS(item.role)}</h2>
        ${item.duration ? `<p style="font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-faint); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; margin-top: 8px;">${escLS(item.duration)}</p>` : ""}
      </header>

      <div class="ls-grid">
        <div class="ls-main" data-reveal>
          <p class="ls-narrative">${escLS(item.storyNarrative || item.description || "")}</p>
          ${listBlock("Responsibilities", responsibilities)}
          ${listBlock("Achievements", achievements)}
          ${galleryHtml}
          ${documentsHtml}
          ${videosHtml}
        </div>

        <aside class="ls-rail">
          ${progressionHtml}
          ${skillsHtml}
        </aside>
      </div>
    </div>
  `;

  // ---- Gallery lightbox -------------------------------------------------
  mountEl.querySelectorAll(".ls-shot").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      const img = gallery[idx];
      if (img) openMediaLightbox({ type: "image", url: img.url, caption: img.caption });
    });
  });

  // ---- Document viewer --------------------------------------------------
  mountEl.querySelectorAll(".ls-doc").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-doc-idx"), 10);
      const doc = documents[idx];
      if (doc) openMediaLightbox({ type: "image", url: doc.url, caption: doc.title, badge: doc.type });
    });
  });

  // ---- Lazy video autoplay ----------------------------------------------
  const videoEls = mountEl.querySelectorAll(".ls-video");
  if (videoEls.length) {
    if ("IntersectionObserver" in window) {
      const vObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
              const p = vid.play();
              if (p && p.catch) p.catch(() => {});
            } else if (!vid.paused) {
              vid.pause();
            }
          });
        },
        { threshold: 0.35 }
      );
      videoEls.forEach((v) => vObs.observe(v));
    } else {
      videoEls.forEach((v) => {
        if (v.dataset.src) v.src = v.dataset.src;
      });
    }
  }

  // ---- Shared lightbox (image or document) ------------------------------
  function openMediaLightbox({ url, caption, badge }) {
    const lb = document.createElement("div");
    lb.className = "lightbox-modal";
    lb.style.cssText =
      "position: fixed; inset: 0; background: rgba(4,5,7,0.95); z-index: 300; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s ease-out; padding: var(--space-4);";

    const hasImg = !!url;
    const media = hasImg
      ? `<img src="${url}" alt="${escAttrLS(caption || "")}" style="max-width: 100%; max-height: 82vh; object-fit: contain; border-radius: var(--radius-md); box-shadow: 0 24px 60px rgba(0,0,0,0.8);" onerror="this.replaceWith(brokenNoticeLS());" />`
      : `<div style="padding: var(--space-6); border: 2px dashed rgba(0,102,255,0.4); border-radius: var(--radius-md); font-family: var(--font-sans); color: var(--color-text-muted);">No file attached to this document.</div>`;

    lb.innerHTML = `
      <div class="lightbox-backdrop" style="position: absolute; inset: 0;"></div>
      <div style="position: relative; z-index: 10; max-width: min(1000px, 94vw); display: flex; flex-direction: column; align-items: center;">
        <button class="lightbox-close" aria-label="Close" style="position: absolute; top: -42px; right: 0; font-size: 2.2rem; color: #fff; background: none; border: none; cursor: pointer;">&times;</button>
        ${badge ? `<span style="align-self: center; margin-bottom: 10px; font-family: var(--font-sans); font-size: var(--fs-2xs); font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #27c93f; border: 1px solid currentColor; padding: 3px 10px; border-radius: 999px;">${escLS(badge)}</span>` : ""}
        ${media}
        ${caption ? `<p style="font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-muted); margin-top: var(--space-2); text-align: center;">${escLS(caption)}</p>` : ""}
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

  // Helper used by inline onerror in the lightbox image.
  window.brokenNoticeLS = function () {
    const d = document.createElement("div");
    d.style.cssText =
      "padding: var(--space-6); border: 2px dashed rgba(230,36,41,0.4); border-radius: var(--radius-md); font-family: var(--font-sans); color: var(--color-text-faint);";
    d.textContent = "Image could not be loaded.";
    return d;
  };

  function escLS(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }
  function escAttrLS(text) {
    return escLS(text).replace(/"/g, "&quot;");
  }
}
