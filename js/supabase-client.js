/**
 * =========================================================================
 * CMS CLOUD CLIENT  (window.cms)
 * -------------------------------------------------------------------------
 * Thin, defensive wrapper around the Supabase JS SDK. It is the ONLY place
 * that talks to the cloud, so the rest of the app can stay backend-agnostic.
 *
 * Design contract:
 *   - If Supabase is not configured (empty js/supabase-config.js) OR the SDK
 *     failed to load, `cms.enabled` is false and every method resolves to a
 *     safe no-op (null / false). The site then runs purely on localStorage.
 *   - Nothing here ever throws to the caller; failures resolve to null/false
 *     and are logged to the console so the public site can never break.
 *
 * Data model (see SETUP-ADMIN.md):
 *   Table `site_state` holds two JSONB documents keyed by id:
 *     • 'published' — world-readable; what visitors see.
 *     • 'draft'     — owner-only; work in progress.
 *   Bucket `media` — public-read image/video storage; owner-only writes.
 *
 * Authentication:
 *   The owner signs in with email (SUPABASE_CONFIG.ownerEmail) + the Owner
 *   Access Key as the password. Supabase validates it SERVER-SIDE. The key
 *   is never stored in client code. RLS then authorizes writes.
 * =========================================================================
 */
(function () {
  const cfg = window.SUPABASE_CONFIG || {};
  const TABLE = cfg.table || "site_state";
  const BUCKET = cfg.bucket || "media";

  const hasSdk = typeof window.supabase !== "undefined" &&
                 typeof window.supabase.createClient === "function";
  const hasConfig = !!(cfg.url && cfg.anonKey && cfg.ownerEmail);
  const enabled = hasSdk && hasConfig;

  let client = null;
  if (enabled) {
    try {
      client = window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      });
    } catch (e) {
      console.warn("[cms] Failed to create Supabase client — staying local.", e);
    }
  }

  const active = enabled && !!client;

  function warnDisabled(method) {
    // Quiet by design: local mode is a first-class, supported state.
    return null;
  }

  const cms = {
    /** True only when the SDK loaded AND config is filled AND client built. */
    enabled: active,

    /** Human-readable reason the cloud is off (for the admin Security panel). */
    statusReason: !hasSdk
      ? "Supabase SDK not loaded (offline or CDN blocked)."
      : !hasConfig
      ? "Not configured — fill in js/supabase-config.js to enable cloud."
      : !client
      ? "Client failed to initialise."
      : "Connected.",

    /** Raw client (rarely needed outside this file). */
    _client: client,

    /* ----------------------------- AUTH ------------------------------ */

    /**
     * Sign the owner in. The access key IS the account password; Supabase
     * validates it server-side. Returns { ok, error }.
     */
    async signIn(accessKey) {
      if (!active) return { ok: false, error: "Cloud not configured." };
      try {
        const { data, error } = await client.auth.signInWithPassword({
          email: cfg.ownerEmail,
          password: accessKey,
        });
        if (error) return { ok: false, error: error.message };
        return { ok: !!data.session, error: null };
      } catch (e) {
        return { ok: false, error: e.message || "Sign-in failed." };
      }
    },

    async signOut() {
      if (!active) return true;
      try {
        await client.auth.signOut();
        return true;
      } catch (e) {
        console.warn("[cms] signOut failed", e);
        return false;
      }
    },

    /** Resolves to true if a valid owner session exists right now. */
    async isAuthenticated() {
      if (!active) return false;
      try {
        const { data } = await client.auth.getSession();
        return !!(data && data.session);
      } catch (e) {
        return false;
      }
    },

    /* -------------------------- CONTENT I/O -------------------------- */

    /** Read the public, published document. Returns the state object or null. */
    async fetchPublished() {
      return this._fetchRow("published");
    },

    /** Read the owner's draft document. Returns the state object or null. */
    async fetchDraft() {
      return this._fetchRow("draft");
    },

    async _fetchRow(id) {
      if (!active) return null;
      try {
        const { data, error } = await client
          .from(TABLE)
          .select("data")
          .eq("id", id)
          .maybeSingle();
        if (error) {
          console.warn(`[cms] fetch '${id}' failed`, error.message);
          return null;
        }
        return data && data.data ? data.data : null;
      } catch (e) {
        console.warn(`[cms] fetch '${id}' threw`, e);
        return null;
      }
    },

    /** Upsert the draft document (owner only, enforced by RLS). */
    async saveDraft(state) {
      return this._writeRow("draft", state);
    },

    /**
     * Publish: writes the given state to BOTH the draft and the published
     * rows so the live site and the working copy are in sync after publish.
     */
    async publish(state) {
      const a = await this._writeRow("published", state);
      const b = await this._writeRow("draft", state);
      return a && b;
    },

    async _writeRow(id, state) {
      if (!active) return false;
      try {
        const { error } = await client
          .from(TABLE)
          .upsert(
            { id, data: state, updated_at: new Date().toISOString() },
            { onConflict: "id" }
          );
        if (error) {
          console.warn(`[cms] write '${id}' failed`, error.message);
          return false;
        }
        return true;
      } catch (e) {
        console.warn(`[cms] write '${id}' threw`, e);
        return false;
      }
    },

    /* ----------------------------- MEDIA ----------------------------- */

    /**
     * Upload a File to the media bucket. Returns { ok, url, path, error }.
     * `folder` groups uploads (e.g. "projects", "roles", "portraits").
     */
    async uploadMedia(file, folder) {
      if (!active) return { ok: false, error: "Cloud not configured." };
      try {
        const safe = (file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${folder || "misc"}/${Date.now()}-${safe}`;
        const { error } = await client.storage
          .from(BUCKET)
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (error) return { ok: false, error: error.message };
        const { data } = client.storage.from(BUCKET).getPublicUrl(path);
        return { ok: true, url: data.publicUrl, path, error: null };
      } catch (e) {
        return { ok: false, error: e.message || "Upload failed." };
      }
    },

    /** List stored media under a folder. Returns [{name, url, path}]. */
    async listMedia(folder) {
      if (!active) return [];
      try {
        const prefix = folder || "";
        const { data, error } = await client.storage
          .from(BUCKET)
          .list(prefix, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
        if (error || !data) return [];
        return data
          .filter((o) => o.name && o.id !== null)
          .map((o) => {
            const path = prefix ? `${prefix}/${o.name}` : o.name;
            const { data: pub } = client.storage.from(BUCKET).getPublicUrl(path);
            return { name: o.name, path, url: pub.publicUrl };
          });
      } catch (e) {
        return [];
      }
    },

    async removeMedia(path) {
      if (!active || !path) return false;
      try {
        const { error } = await client.storage.from(BUCKET).remove([path]);
        return !error;
      } catch (e) {
        return false;
      }
    },
  };

  window.cms = cms;

  if (!active) {
    console.info(
      "[cms] Local mode — " + cms.statusReason +
        " Content is stored in this browser only."
    );
  } else {
    console.info("[cms] Cloud mode active (Supabase).");
  }
})();
