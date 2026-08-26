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

  // ---- Normalize Media --------------------------------------------------
  let mediaItems = [];
  if (Array.isArray(item.mediaGallery) && item.mediaGallery.length) {
    mediaItems = item.mediaGallery
      .filter((m) => m && m.url)
      .map((m, i) => ({
        id: m.id || "m-" + i,
        type: m.type === "video" ? "video" : "image",
        url: m.url,
        caption: m.caption || "",
        order: m.order !== undefined ? m.order : i,
      }));
  } else {
    // Fallback to legacy gallery + videos
    const gList = (item.gallery || [])
      .map((g) => (typeof g === "string" ? { url: g, caption: "" } : g))
      .filter((g) => g && g.url)
      .slice(0, 6)
      .map((g, i) => ({ id: "g-" + i, type: "image", url: g.url, caption: g.caption || "", order: i }));

    const vList = (item.videos || [])
      .map((v) => (typeof v === "string" ? { url: v, caption: "" } : v))
      .filter((v) => v && v.url)
      .map((v, i) => ({ id: "v-" + i, type: "video", url: v.url, caption: v.caption || "", order: gList.length + i }));

    mediaItems = [...gList, ...vList];
  }

  // Ensure photo limit (max 6 images) while allowing videos
  const imageCount = mediaItems.filter((m) => m.type === "image").length;
  if (imageCount > 6) {
    let seenPhotos = 0;
    mediaItems = mediaItems.filter((m) => {
      if (m.type === "image") {
        seenPhotos++;
        return seenPhotos <= 6;
      }
      return true;
    });
  }

  const documents = (
    item.documents && item.documents.length
      ? item.documents
      : item.document
      ? [item.document]
      : []
  ).filter((d) => d && (d.url || d.title));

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

  // ---- Asymmetric Bento Media Gallery -----------------------------------
  const bentoGalleryHtml = mediaItems.length
    ? `
      <div class="ls-block">
        <h4 class="ls-h">Media Gallery</h4>
        <div class="ls-bento-grid" data-count="${mediaItems.length}">
          ${mediaItems
            .map((m, idx) => {
              const isVideo = m.type === "video";
              return `
              <div class="ls-bento-item ${idx === 0 ? 'ls-bento-lead' : ''} ${isVideo ? 'ls-bento-video' : ''}" data-idx="${idx}" style="cursor: pointer;">
                ${isVideo ? `
                  <div class="ls-video-thumb-wrap">
                    <video class="ls-video-bg" data-src="${m.url}" muted loop playsinline preload="none" style="width: 100%; height: 100%; object-fit: cover;"></video>
                    <div class="ls-video-overlay">
                      <span class="ls-video-play-btn">&#9654;</span>
                      <span class="ls-video-badge">VIDEO</span>
                    </div>
                  </div>
                ` : `
                  <img src="${m.url}" alt="${escAttrLS(m.caption || "Event photo " + (idx + 1))}" loading="lazy" onerror="this.parentElement.classList.add('ls-shot--broken'); this.remove();" />
                `}
                ${m.caption ? `<span class="ls-shot__cap">${escLS(m.caption)}</span>` : ""}
              </div>`;
            })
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

  // ---- Compose ----------------------------------------------------------
  mountEl.innerHTML = `
    <style>
      .ls-wrap { padding-block: var(--space-6) var(--space-8); }
      .ls-grid { display: grid; grid-template-columns: 1.4fr 0.9fr; gap: var(--space-6); margin-top: var(--space-5); align-items: start; }
      .ls-h { font-family: var(--font-sans); font-size: var(--fs-2xs); color: #E62429; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: var(--space-2); }
      .ls-narrative { font-family: var(--font-sans); font-size: var(--fs-lg); color: var(--color-text); line-height: 1.7; }
      .ls-block { margin-top: var(--space-5); }
      .ls-rail { display: flex; flex-direction: column; gap: var(--space-5); position: sticky; top: 90px; }
      .ls-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
      .ls-list__item { display: flex; gap: 12px; align-items: flex-start; font-family: var(--font-sans); font-size: var(--fs-sm); color: var(--color-text); line-height: 1.55; }
      .ls-list__mark { flex: none; width: 7px; height: 7px; margin-top: 7px; border-radius: 2px; background: linear-gradient(135deg, #0066FF, #E62429); }
      
      /* Asymmetric Bento Grid */
      .ls-bento-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        grid-auto-rows: 180px;
        gap: 12px;
      }
      .ls-bento-grid[data-count="1"] { grid-template-columns: 1fr; grid-auto-rows: 320px; }
      .ls-bento-grid[data-count="2"] { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 240px; }
      .ls-bento-grid[data-count="3"] { grid-template-columns: repeat(3, 1fr); grid-auto-rows: 200px; }
      .ls-bento-grid[data-count="3"] .ls-bento-lead { grid-column: span 2; grid-row: span 1; }
      .ls-bento-grid[data-count="4"] .ls-bento-lead,
      .ls-bento-grid[data-count="5"] .ls-bento-lead,
      .ls-bento-grid[data-count="6"] .ls-bento-lead {
        grid-column: span 2;
        grid-row: span 2;
      }
      .ls-bento-item {
        position: relative;
        border: 1px solid var(--color-hairline);
        border-radius: var(--radius-md);
        overflow: hidden;
        background: linear-gradient(135deg, rgba(0,102,255,0.08), rgba(8,9,12,0.7));
        transition: transform var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast);
      }
      .ls-bento-item:hover {
        transform: translateY(-3px);
        border-color: rgba(0,102,255,0.45);
        box-shadow: 0 12px 30px rgba(0,0,0,0.5);
      }
      .ls-bento-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.4s ease;
      }
      .ls-bento-item:hover img {
        transform: scale(1.03);
      }
      .ls-video-thumb-wrap {
        width: 100%;
        height: 100%;
        position: relative;
        background: #000;
      }
      .ls-video-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: rgba(0,0,0,0.4);
        transition: background 0.2s ease;
      }
      .ls-bento-item:hover .ls-video-overlay {
        background: rgba(0,0,0,0.2);
      }
      .ls-video-play-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(0,102,255,0.85);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
        padding-left: 3px;
        box-shadow: 0 4px 16px rgba(0,102,255,0.4);
        transition: transform 0.2s ease, background 0.2s ease;
      }
      .ls-bento-item:hover .ls-video-play-btn {
        transform: scale(1.1);
        background: #0066FF;
      }
      .ls-video-badge {
        position: absolute;
        top: 10px;
        right: 10px;
        font-family: var(--font-mono);
        font-size: 8px;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: #fff;
        background: rgba(0,0,0,0.65);
        border: 1px solid rgba(255,255,255,0.2);
        padding: 2px 6px;
        border-radius: 4px;
      }
      .ls-shot__cap {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 20px 12px 8px;
        font-family: var(--font-sans);
        font-size: var(--fs-2xs);
        font-weight: 600;
        color: #fff;
        text-align: left;
        background: linear-gradient(transparent, rgba(0,0,0,0.85));
        pointer-events: none;
      }
      .ls-shot--broken::after {
        content: "Media unavailable";
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--font-sans);
        font-size: var(--fs-2xs);
        color: var(--color-text-faint);
      }
      .ls-doc:hover { border-color: rgba(0,102,255,0.45); transform: translateY(-2px); }

      /* Lightbox Navigation */
      .lb-nav-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: rgba(15,17,22,0.8);
        border: 1px solid rgba(255,255,255,0.2);
        color: #fff;
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        z-index: 20;
      }
      .lb-nav-btn:hover {
        background: var(--color-blue-bright);
        border-color: var(--color-blue-bright);
        box-shadow: 0 0 15px rgba(0,102,255,0.5);
      }
      .lb-nav-prev { left: 24px; }
      .lb-nav-next { right: 24px; }
      .lb-counter {
        font-family: var(--font-mono);
        font-size: var(--fs-2xs);
        color: var(--color-text-muted);
        margin-bottom: 6px;
      }

      @media (max-width: 860px) {
        .ls-grid { grid-template-columns: 1fr; gap: var(--space-5); }
        .ls-rail { position: static; }
        .ls-bento-grid { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 150px; }
        .ls-bento-grid .ls-bento-lead { grid-column: span 2; grid-row: span 1; }
        .lb-nav-prev { left: 8px; }
        .lb-nav-next { right: 8px; }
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
          ${bentoGalleryHtml}
          ${documentsHtml}
        </div>

        <aside class="ls-rail">
          ${progressionHtml}
          ${skillsHtml}
        </aside>
      </div>
    </div>
  `;

  // ---- Bento Gallery Lightbox with Next/Prev Navigation -----------------
  mountEl.querySelectorAll(".ls-bento-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      openGalleryLightbox(idx);
    });
  });

  // ---- Document viewer --------------------------------------------------
  mountEl.querySelectorAll(".ls-doc").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-doc-idx"), 10);
      const doc = documents[idx];
      if (doc) openSingleMediaLightbox({ type: "image", url: doc.url, caption: doc.title, badge: doc.type });
    });
  });

  // ---- Lazy preview video autoplay for bento cards -----------------------
  const videoEls = mountEl.querySelectorAll(".ls-video-bg");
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

  // ---- Multi-item Gallery Lightbox (Images & Videos) ---------------------
  function openGalleryLightbox(initialIdx) {
    let currentIdx = initialIdx;

    const lb = document.createElement("div");
    lb.className = "lightbox-modal";
    lb.style.cssText =
      "position: fixed; inset: 0; background: rgba(4,5,7,0.96); z-index: 300; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s ease-out; padding: var(--space-4);";

    lb.innerHTML = `
      <div class="lightbox-backdrop" style="position: absolute; inset: 0;"></div>
      ${mediaItems.length > 1 ? '<button type="button" class="lb-nav-btn lb-nav-prev" aria-label="Previous media">&#8249;</button>' : ''}
      ${mediaItems.length > 1 ? '<button type="button" class="lb-nav-btn lb-nav-next" aria-label="Next media">&#8250;</button>' : ''}
      <div class="lb-content-wrap" style="position: relative; z-index: 10; max-width: min(1000px, 92vw); display: flex; flex-direction: column; align-items: center; width: 100%;">
        <button class="lightbox-close" aria-label="Close" style="position: absolute; top: -46px; right: 0; font-size: 2.2rem; color: #fff; background: none; border: none; cursor: pointer;">&times;</button>
        <div class="lb-counter"></div>
        <div class="lb-media-stage" style="width: 100%; display: flex; justify-content: center; align-items: center;"></div>
        <p class="lb-caption" style="font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-muted); margin-top: var(--space-2); text-align: center; max-width: 700px;"></p>
      </div>`;

    document.body.appendChild(lb);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => (lb.style.opacity = "1"));

    function renderSlide(idx) {
      currentIdx = (idx + mediaItems.length) % mediaItems.length;
      const item = mediaItems[currentIdx];
      if (!item) return;

      const counterEl = lb.querySelector(".lb-counter");
      const stageEl = lb.querySelector(".lb-media-stage");
      const captionEl = lb.querySelector(".lb-caption");

      if (counterEl) {
        counterEl.textContent = `${currentIdx + 1} of ${mediaItems.length}`;
      }

      if (captionEl) {
        captionEl.textContent = item.caption || "";
      }

      if (stageEl) {
        stageEl.innerHTML = "";
        if (item.type === "video") {
          const videoEl = document.createElement("video");
          videoEl.src = item.url;
          videoEl.controls = true;
          videoEl.autoplay = true;
          videoEl.playsInline = true;
          videoEl.style.cssText = "max-width: 100%; max-height: 75vh; border-radius: var(--radius-md); box-shadow: 0 24px 60px rgba(0,0,0,0.85); background: #000;";
          stageEl.appendChild(videoEl);
        } else {
          const imgEl = document.createElement("img");
          imgEl.src = item.url;
          imgEl.alt = item.caption || "";
          imgEl.style.cssText = "max-width: 100%; max-height: 78vh; object-fit: contain; border-radius: var(--radius-md); box-shadow: 0 24px 60px rgba(0,0,0,0.85);";
          imgEl.onerror = () => { imgEl.replaceWith(window.brokenNoticeLS()); };
          stageEl.appendChild(imgEl);
        }
      }
    }

    renderSlide(currentIdx);

    const prevBtn = lb.querySelector(".lb-nav-prev");
    const nextBtn = lb.querySelector(".lb-nav-next");
    if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(currentIdx + 1));

    const close = () => {
      lb.style.opacity = "0";
      document.removeEventListener("keydown", onKeyDown);
      setTimeout(() => {
        lb.remove();
        document.body.style.overflow = "";
      }, 200);
    };

    function onKeyDown(e) {
      if (e.key === "Escape") {
        close();
      } else if (e.key === "ArrowLeft") {
        renderSlide(currentIdx - 1);
      } else if (e.key === "ArrowRight") {
        renderSlide(currentIdx + 1);
      }
    }

    lb.querySelector(".lightbox-close").addEventListener("click", close);
    lb.querySelector(".lightbox-backdrop").addEventListener("click", close);
    document.addEventListener("keydown", onKeyDown);
  }

  // ---- Single Media Lightbox (e.g. for Official Documents) ---------------
  function openSingleMediaLightbox({ url, caption, badge }) {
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
