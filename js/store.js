/**
 * PORTFOLIO REACTIVE STATE STORE
 * Manages dynamic local persistence for all editable portfolio sections.
 * Automatically handles data migrations for new routing and story parameters.
 */
(function() {
  const STORE_KEY = "portfolio_data";
  let state = {};
  const subscribers = [];

  function normalizeState(s) {
    if (!s || typeof s !== "object") return s;

    // Migrate Projects
    if (Array.isArray(s.projects)) {
      s.projects.forEach((p, i) => {
        if (!p) return;
        if (p.githubUrl === undefined) p.githubUrl = p.github || "";
        if (p.liveUrl === undefined) p.liveUrl = p.demo || "";
        if (!p.github) p.github = p.githubUrl;
        if (!p.demo) p.demo = p.liveUrl;
        if (p.images === undefined) p.images = [];
      });
    }

    // Migrate Certifications
    if (Array.isArray(s.certifications)) {
      s.certifications.forEach((c, i) => {
        if (!c) return;
        if (c.imageUrl === undefined) c.imageUrl = c.image || "";
        if (c.verifyUrl === undefined) c.verifyUrl = c.verificationUrl || "";
        if (!c.image) c.image = c.imageUrl;
        if (!c.verificationUrl) c.verificationUrl = c.verifyUrl;
        if (c.competencies === undefined) c.competencies = [];
      });
    }

    // Migrate Leadership Roles & Media Gallery
    if (Array.isArray(s.leadership)) {
      s.leadership.forEach((r, i) => {
        if (!r) return;
        if (!Array.isArray(r.mediaGallery)) {
          r.mediaGallery = [];
          // Auto-migrate from existing legacy gallery & videos if present
          let orderCount = 0;
          if (Array.isArray(r.gallery)) {
            r.gallery.forEach((g) => {
              if (!g) return;
              const url = typeof g === "string" ? g : g.url;
              const caption = typeof g === "string" ? "" : (g.caption || "");
              if (url) {
                r.mediaGallery.push({
                  id: "mg-" + (++orderCount),
                  type: "image",
                  url: url,
                  caption: caption,
                  order: orderCount - 1
                });
              }
            });
          }
          if (Array.isArray(r.videos)) {
            r.videos.forEach((v) => {
              if (!v) return;
              const url = typeof v === "string" ? v : v.url;
              const caption = typeof v === "string" ? "" : (v.caption || "");
              if (url) {
                r.mediaGallery.push({
                  id: "mg-" + (++orderCount),
                  type: "video",
                  url: url,
                  caption: caption,
                  order: orderCount - 1
                });
              }
            });
          }
        }
        if (!Array.isArray(r.gallery)) r.gallery = [];
        if (!Array.isArray(r.documents)) r.documents = [];
        if (!Array.isArray(r.videos)) r.videos = [];
        if (!Array.isArray(r.roleProgression)) r.roleProgression = [];
        if (!Array.isArray(r.responsibilities)) r.responsibilities = [];
        if (!Array.isArray(r.achievements)) r.achievements = [];
        if (!Array.isArray(r.skillsDeveloped)) r.skillsDeveloped = [];
      });
    }

    return s;
  }

  function loadState() {
    const raw = localStorage.getItem(STORE_KEY);
    const siteConfigCopy = JSON.parse(JSON.stringify(window.SITE_CONFIG || {}));
    if (raw) {
      try {
        state = JSON.parse(raw);
        if (!state || typeof state !== "object" || Array.isArray(state)) {
          state = siteConfigCopy;
        } else {
          // Defensively fill in any missing top-level keys from seed config without wiping edits
          Object.keys(siteConfigCopy).forEach((key) => {
            if (state[key] === undefined || state[key] === null) {
              state[key] = siteConfigCopy[key];
            }
          });
          state.schemaVersion = siteConfigCopy.schemaVersion || 4;
        }
        normalizeState(state);
        saveState();
      } catch (e) {
        console.error("Failed to parse stored state. Re-seeding from config.", e);
        state = normalizeState(siteConfigCopy);
        saveState();
      }
    } else {
      state = normalizeState(siteConfigCopy);
      saveState();
    }
  }

  function saveState() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  const store = {
    getState() {
      return state;
    },

    updateState(updatedFields) {
      state = { ...state, ...updatedFields };
      saveState();
      this.notify();
    },

    /**
     * Replace the entire state (deep) — used by cloud hydration (Supabase
     * published content) and by full JSON import. Persists to the local
     * cache and notifies subscribers so the UI re-renders.
     * @param {object} nextState  full state object
     * @param {boolean} persist   write to localStorage cache (default true)
     */
    replaceState(nextState, persist) {
      if (!nextState || typeof nextState !== "object") return;
      state = normalizeState(nextState);
      if (persist !== false) saveState();
      this.notify();
    },

    /** Force-write the current in-memory state to the local cache. */
    persist() {
      saveState();
    },

    resetState() {
      state = normalizeState(JSON.parse(JSON.stringify(window.SITE_CONFIG)));
      saveState();
      this.notify();
    },

    subscribe(callback) {
      subscribers.push(callback);
      return () => {
        const idx = subscribers.indexOf(callback);
        if (idx !== -1) subscribers.splice(idx, 1);
      };
    },

    notify() {
      subscribers.forEach(cb => {
        try {
          cb(state);
        } catch (e) {
          console.error("Subscriber re-render failed: ", e);
        }
      });
    }
  };

  loadState();
  window.store = store;
})();
