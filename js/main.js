/**
 * MAIN ENTRY POINT
 * -------------------------------------------------------------------------
 * 1. Renders layout chrome (header, terminal drawer, footer).
 * 2. Wires the reactive store to the router so any content change re-renders.
 * 3. Boots the router immediately from the LOCAL cache (instant paint).
 * 4. If a cloud backend is configured, hydrates the PUBLISHED document from
 *    Supabase in the background and swaps it in — so every visitor sees what
 *    the owner has published, from any device, with zero code changes.
 * 5. Restores an active admin session if one exists.
 *
 * Cloud is strictly additive: with no Supabase config the site behaves
 * exactly as the local-only version.
 */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Layout chrome
  renderHeader(document.getElementById("site-header"));
  renderTerminal(document.getElementById("terminal-mount"));
  applyFooter(window.store.getState());

  // 2. Reactive re-render on any store change
  window.store.subscribe((state) => {
    if (window.router && window.router.triggerUpdate) {
      window.router.triggerUpdate();
    }
    applyFooter(state);
    // Header depends on nav config — keep it fresh after edits/publish.
    renderHeader(document.getElementById("site-header"));
  });

  // 3. Launch router from the local cache (fast first paint)
  if (window.router && window.router.init) {
    window.router.init();
  }

  // 4. Cloud hydration (background, non-blocking, best-effort)
  hydrateFromCloud();

  // 5. Restore an active admin session if present
  if (sessionStorage.getItem("admin_session") === "active") {
    setTimeout(() => {
      if (window.openAdminPanel) {
        console.log("Restoring active Admin Panel session.");
        window.openAdminPanel();
      }
    }, 400);
  }
});

/**
 * Pull the published document from the cloud (if configured) and swap it into
 * the store. Merges defensively over the seed so any field the published doc
 * is missing (e.g. after a schema bump) falls back to the local default.
 */
async function hydrateFromCloud() {
  if (!window.cms || !window.cms.enabled) return;
  try {
    const published = await window.cms.fetchPublished();
    if (published && typeof published === "object") {
      const merged = deepMergeState(
        JSON.parse(JSON.stringify(window.SITE_CONFIG)),
        published
      );
      window.store.replaceState(merged, true);
      console.info("[cms] Hydrated published content from cloud.");
    }
  } catch (e) {
    console.warn("[cms] Cloud hydration skipped:", e);
  }
}

/**
 * Shallow-per-top-level merge: cloud values win, but any top-level key absent
 * from the cloud doc keeps its seed default. Arrays/objects from the cloud are
 * taken wholesale (the CMS always writes complete sections).
 */
function deepMergeState(base, override) {
  const out = Array.isArray(base) ? base.slice() : { ...base };
  Object.keys(override || {}).forEach((k) => {
    const ov = override[k];
    if (ov === null || ov === undefined) return;
    out[k] = ov;
  });
  return out;
}

/** Populate the editable footer from siteSettings + identity. */
function applyFooter(state) {
  if (!state) return;
  const nameEl = document.getElementById("footer-name");
  const noteEl = document.getElementById("footer-note");
  const textEl = document.getElementById("footer-text");
  const footer = (state.siteSettings && state.siteSettings.footer) || {};
  const name =
    (state.idCard && state.idCard.name) ||
    (state.hero && state.hero.name) ||
    "";
  if (nameEl && name) nameEl.textContent = name;
  if (noteEl && footer.note) noteEl.textContent = footer.note;
  if (textEl && footer.text) textEl.textContent = footer.text;
}
