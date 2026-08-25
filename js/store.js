/**
 * PORTFOLIO REACTIVE STATE STORE
 * Manages dynamic local persistence for all editable portfolio sections.
 * Automatically handles data migrations for new routing and story parameters.
 */
(function() {
  const STORE_KEY = "portfolio_data";
  let state = {};
  const subscribers = [];

  function loadState() {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      try {
        state = JSON.parse(raw);
        
        // Force upgrade/re-seed if the seed schema changed or stored data is old/incomplete.
        const siteConfigCopy = JSON.parse(JSON.stringify(window.SITE_CONFIG));

        // A schemaVersion mismatch is the primary, explicit re-seed trigger: bump
        // SITE_CONFIG.schemaVersion whenever the seed content changes. The remaining
        // checks are defensive fallbacks for very old copies saved before versioning.
        const needsUpgrade = state.schemaVersion !== siteConfigCopy.schemaVersion ||
                             !state.certifications ||
                             state.certifications.length < siteConfigCopy.certifications.length ||
                             !state.leadership ||
                             !state.leadership[0] ||
                             !state.leadership[0].storyNarrative ||
                             !state.leadership[0].documents ||
                             !state.about ||
                             !state.about.narrative ||
                             !state.about.workAreas ||
                             !state.hero ||
                             !state.hero.bio ||
                             !state.resume ||
                             !state.siteSettings ||
                             !state.projects ||
                             !state.projects[0] ||
                             !state.projects[0].overview ||
                             (state.ticker && state.ticker.separator === "//") ||
                             !state.skills ||
                             Object.keys(state.skills).length === 0;
                             
        if (needsUpgrade) {
          console.log("Upgrading local storage to match new multi-page portfolio schema.");
          state = siteConfigCopy;
          saveState();
        } else {
          // Merge missing keys safely
          if (!state.nav) state.nav = siteConfigCopy.nav;
          saveState();
        }
      } catch (e) {
        console.error("Failed to parse stored state. Re-seeding from config.", e);
        state = JSON.parse(JSON.stringify(window.SITE_CONFIG));
        saveState();
      }
    } else {
      state = JSON.parse(JSON.stringify(window.SITE_CONFIG));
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
      state = nextState;
      if (persist !== false) saveState();
      this.notify();
    },

    /** Force-write the current in-memory state to the local cache. */
    persist() {
      saveState();
    },

    resetState() {
      state = JSON.parse(JSON.stringify(window.SITE_CONFIG));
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
