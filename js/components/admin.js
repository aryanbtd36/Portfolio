/**
 * =========================================================================
 * ADMIN / CMS CONTROL PANEL  (window.openAdminPanel / window.closeAdminPanel)
 * -------------------------------------------------------------------------
 * A full content-management panel for the portfolio. It is reached ONLY via a
 * secret entry (terminal `admin` command or the contact backdoor) — those are
 * navigation triggers, NOT the security mechanism. The panel ALWAYS presents a
 * login gate first:
 *
 *   • Cloud mode (Supabase configured): the Owner Access Key is the account
 *     password; window.cms.signIn() validates it SERVER-SIDE. The key never
 *     appears in this file or anywhere in the client bundle.
 *   • Local preview mode (no Supabase): a legacy local passphrase unlocks
 *     editing of THIS browser's localStorage copy only. There is no server and
 *     no shared data to protect in this mode.
 *
 * Editing model: a single working `draft` (deep copy of the live store state)
 * is bound to the form via path-based data-binding (data-bind="hero.name")
 * using event delegation. Structural actions use data-action="...". Saving
 * commits the draft to the store (live site updates instantly) and, when cloud
 * is enabled, to Supabase (Save Draft → draft row; Publish → published row).
 *
 * Nothing user-facing is hardcoded — every field maps to window.store state,
 * which is seeded from js/config.js and thereafter owned by this panel.
 * =========================================================================
 */
(function () {
  "use strict";

  /* Local-preview credential ONLY. This is NOT the Owner Access Key and grants
     access to this browser's localStorage copy alone (no server, no cloud). */
  var LOCAL_PREVIEW_PHRASE = "open-sesame-2026";

  var IMG_LIMIT_PROJECT = 10; // max images per project  (also enforced server-side)
  var IMG_LIMIT_ROLE = 6;     // max photos per role      (also enforced server-side)

  var built = false;
  var authed = false;
  var draft = null;
  var activePanel = "dashboard";
  var statusTimer = null;
  var pendingUpload = null; // { target, folder }
  var mediaCache = [];      // cloud media library listing
  var expanded = { projects: {}, leadership: {}, certifications: {} };

  /* ----------------------------- utilities ----------------------------- */

  function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }
  function escAttr(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function isIndex(k) { return /^\d+$/.test(k); }

  function getByPath(obj, path) {
    if (!path) return obj;
    var keys = String(path).split(".");
    var o = obj;
    for (var i = 0; i < keys.length; i++) {
      if (o == null) return undefined;
      o = o[isIndex(keys[i]) ? Number(keys[i]) : keys[i]];
    }
    return o;
  }
  function setByPath(obj, path, val) {
    var keys = String(path).split(".");
    var o = obj;
    for (var i = 0; i < keys.length - 1; i++) {
      var k = isIndex(keys[i]) ? Number(keys[i]) : keys[i];
      var nextIsIdx = isIndex(keys[i + 1]);
      if (o[k] == null) o[k] = nextIsIdx ? [] : {};
      o = o[k];
    }
    var last = keys[keys.length - 1];
    o[isIndex(last) ? Number(last) : last] = val;
  }

  function cloudOn() { return !!(window.cms && window.cms.enabled); }

  function slugify(s) {
    return String(s || "").toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
  }
  function uniqueId(arr, base) {
    var id = base, n = 2;
    var has = function (x) { return (arr || []).some(function (it) { return it && it.id === x; }); };
    while (has(id)) { id = base + "-" + n; n++; }
    return id;
  }

  /* ----------------------------- templates ----------------------------- */

  function templateFor(kind) {
    switch (kind) {
      case "image": return { url: "", caption: "" };
      case "video": return { url: "", caption: "" };
      case "media-image": return { id: uniqueId([], "mg"), type: "image", url: "", caption: "", order: 0 };
      case "media-video": return { id: uniqueId([], "mg"), type: "video", url: "", caption: "", order: 0 };
      case "progression": return { role: "", duration: "" };
      case "doc": return { type: "Other", title: "", url: "" };
      case "nav": return { label: "", href: "#/", visible: true };
      case "section": return { key: "", label: "", visible: true };
      case "version": return { label: "", url: "" };
      case "string":
      default: return "";
    }
  }

  function newProject() {
    var arr = draft.projects || [];
    return {
      id: uniqueId(arr, "new-project"), title: "New Project",
      description: "", tags: [], githubUrl: "", liveUrl: "", github: "", demo: "",
      category: "", year: "", status: "In Progress",
      featured: false, published: false, order: arr.length + 1,
      role: "", duration: "", overview: "", problem: "", solution: "",
      features: [], architecture: "", stack: [], challenges: "",
      results: "", contribution: "", images: []
    };
  }
  function newRole() {
    var arr = draft.leadership || [];
    return {
      id: uniqueId(arr, "new-role"), role: "New Role", organization: "",
      duration: "", published: false, order: arr.length + 1, description: "",
      roleProgression: [], storyNarrative: "", responsibilities: [],
      achievements: [], skillsDeveloped: [], mediaGallery: [], gallery: [], documents: [], videos: []
    };
  }
  function newCert() {
    var arr = draft.certifications || [];
    return {
      id: uniqueId(arr, "new-cert"), title: "New Certification", issuer: "",
      credentialId: "", date: "", published: false, order: arr.length + 1,
      verifyUrl: "", verificationUrl: "", description: "", competencies: [],
      imageUrl: "", image: ""
    };
  }

  /* ------------------------- field HTML builders ------------------------ */

  function field(label, path, opts) {
    opts = opts || {};
    var val = getByPath(draft, path);
    var type = opts.type || "text";
    var span = opts.full ? " span-2" : "";
    var ph = opts.ph ? ' placeholder="' + escAttr(opts.ph) + '"' : "";
    var hint = opts.hint ? '<span class="adm-hint">' + esc(opts.hint) + "</span>" : "";

    if (type === "textarea") {
      return '<div class="form-group span-2"><label>' + esc(label) + "</label>" +
        '<textarea data-bind="' + escAttr(path) + '"' + ph + '>' + esc(val || "") + "</textarea>" + hint + "</div>";
    }
    if (type === "checkbox") {
      return '<div class="form-group' + span + '"><label class="adm-check"><input type="checkbox" data-bind="' +
        escAttr(path) + '"' + (val !== false ? " checked" : "") + "/> " + esc(label) + "</label>" + hint + "</div>";
    }
    if (type === "csv") {
      var joined = Array.isArray(val) ? val.join(", ") : (val || "");
      return '<div class="form-group' + span + '"><label>' + esc(label) + "</label>" +
        '<input type="text" data-type="csv" data-bind="' + escAttr(path) + '" value="' + escAttr(joined) + '"' + ph + "/>" + hint + "</div>";
    }
    if (type === "select") {
      var options = (opts.options || []).map(function (o) {
        return '<option value="' + escAttr(o) + '"' + (String(val) === String(o) ? " selected" : "") + ">" + esc(o) + "</option>";
      }).join("");
      return '<div class="form-group' + span + '"><label>' + esc(label) + "</label>" +
        '<select data-bind="' + escAttr(path) + '">' + options + "</select>" + hint + "</div>";
    }
    var dt = type === "number" ? ' data-type="number"' : "";
    var it = type === "number" ? "number" : "text";
    return '<div class="form-group' + span + '"><label>' + esc(label) + "</label>" +
      '<input type="' + it + '"' + dt + ' data-bind="' + escAttr(path) + '" value="' +
      escAttr(val == null ? "" : val) + '"' + ph + "/>" + hint + "</div>";
  }

  function mediaField(label, path, folder, opts) {
    opts = opts || {};
    var val = getByPath(draft, path) || "";
    var isImg = !opts.kind || opts.kind === "image";
    var accept = opts.accept ? ' data-accept="' + escAttr(opts.accept) + '"' : "";
    var preview = "";
    if (val) {
      preview = isImg
        ? '<img class="adm-media-preview" src="' + escAttr(val) + '" alt="" onerror="this.style.display=\'none\'"/>'
        : '<a class="adm-media-link" href="' + escAttr(val) + '" target="_blank" rel="noopener">Open file &#8599;</a>';
    }
    var wrapClass = opts.full === false ? "form-group" : "form-group span-2";
    return '<div class="' + wrapClass + '"><label>' + esc(label) + "</label>" +
      '<div class="adm-media-row">' +
      '<input type="text" data-bind="' + escAttr(path) + '" value="' + escAttr(val) +
      '" placeholder="' + escAttr(opts.ph || "Paste a URL, or use Upload \u2192") + '"/>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' +
      escAttr(path) + '" data-folder="' + escAttr(folder || "misc") + '"' + accept + ">UPLOAD</button>" +
      "</div>" + preview + "</div>";
  }

  function rowCtrls(path, idx) {
    return '<div class="adm-litem-ctrls">' +
      '<button type="button" class="adm-mini" data-action="list-move" data-path="' + escAttr(path) + '" data-idx="' + idx + '" data-dir="-1" title="Move up">\u2191</button>' +
      '<button type="button" class="adm-mini" data-action="list-move" data-path="' + escAttr(path) + '" data-idx="' + idx + '" data-dir="1" title="Move down">\u2193</button>' +
      '<button type="button" class="adm-mini adm-danger" data-action="list-del" data-path="' + escAttr(path) + '" data-idx="' + idx + '" title="Remove">\u2715</button>' +
      "</div>";
  }

  function subhead(label, addBtn) {
    return '<div class="adm-subhead"><span>' + esc(label) + "</span>" + (addBtn || "") + "</div>";
  }
  function addBtn(path, kind, text, limit) {
    var lim = limit ? ' data-limit="' + limit + '"' : "";
    return '<button type="button" class="btn btn--secondary btn--sm" data-action="list-add" data-path="' +
      escAttr(path) + '" data-kind="' + kind + '"' + lim + ">" + esc(text || "+ ADD") + "</button>";
  }

  function stringList(label, basePath, opts) {
    opts = opts || {};
    var arr = getByPath(draft, basePath) || [];
    var rows = arr.map(function (v, i) {
      return '<div class="adm-litem">' +
        '<input type="text" data-bind="' + escAttr(basePath + "." + i) + '" value="' + escAttr(v) +
        '" placeholder="' + escAttr(opts.ph || "") + '"/>' + rowCtrls(basePath, i) + "</div>";
    }).join("");
    return '<div class="adm-subblock">' + subhead(label, addBtn(basePath, "string", "+ ADD")) +
      '<div class="adm-list">' + (rows || '<p class="adm-empty">None yet.</p>') + "</div></div>";
  }

  /* ------------------------------ panels ------------------------------- */

  function paneTitle(t, sub) {
    return '<h4 class="pane-title">' + esc(t) + "</h4>" +
      (sub ? '<p class="pane-intro">' + esc(sub) + "</p>" : "");
  }

  function panelDashboard() {
    var s = draft;
    var projTotal = (s.projects || []).length;
    var projPub = (s.projects || []).filter(function (p) { return p.published !== false; }).length;
    var roles = (s.leadership || []).length;
    var certs = (s.certifications || []).length;
    var skillCount = Object.keys(s.skills || {}).reduce(function (n, k) { return n + (s.skills[k] || []).length; }, 0);
    var conn = cloudOn() ? "Cloud connected (Supabase)" : "Local preview (this browser)";

    function card(n, label, panel) {
      return '<button type="button" class="adm-stat" data-action="panel" data-panel="' + panel + '">' +
        '<span class="adm-stat-n">' + n + "</span><span class=\"adm-stat-l\">" + esc(label) + "</span></button>";
    }
    var stats = '<div class="adm-stat-grid">' +
      card(projPub + " / " + projTotal, "Projects (live/total)", "projects") +
      card(roles, "Leadership roles", "leadership") +
      card(certs, "Certifications", "certifications") +
      card(skillCount, "Skills listed", "skills") + "</div>";

    var quick = '<div class="adm-subblock">' + subhead("Quick actions") +
      '<div class="adm-quick">' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="quick-add" data-kind="project">+ New project</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="quick-add" data-kind="role">+ New role</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="quick-add" data-kind="cert">+ New certification</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="panel" data-panel="hero">Edit hero</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="panel" data-panel="resume">Update r\u00e9sum\u00e9</button>' +
      "</div></div>";

    var status = '<div class="adm-note ' + (cloudOn() ? "ok" : "") + '">' +
      "<strong>Status:</strong> " + esc(conn) + ". " +
      (cloudOn()
        ? "Use <strong>Save Draft</strong> while you work, then <strong>Publish Live</strong> to update what visitors see."
        : "Changes save to this browser only. Configure Supabase (see SETUP-ADMIN.md) to publish across devices.") +
      "</div>";

    return paneTitle("Dashboard", "Overview of everything on your site.") + status + stats + quick;
  }

  function panelHero() {
    return paneTitle("Hero", "The first thing visitors read. The bio types out once on load.") +
      '<div class="form-grid">' +
      field("Eyebrow (small label above name)", "hero.eyebrow", { full: true }) +
      field("Name (large display)", "hero.name", { full: true }) +
      field("Tagline", "hero.tag", { full: true }) +
      field("Bio (typed introduction)", "hero.bio", { type: "textarea" }) +
      field("Availability line", "hero.availability", { full: true }) +
      field("Primary button label", "hero.primaryCta.label") +
      field("Primary button link", "hero.primaryCta.href", { ph: "#/projects" }) +
      field("Short bio (fallback used elsewhere)", "hero.bioCard", { type: "textarea" }) +
      "</div>";
  }

  function panelAbout() {
    return paneTitle("About", "The editorial About section.") +
      '<div class="form-grid">' +
      field("Heading", "about.heading", { full: true }) +
      field("Lead paragraph (large)", "about.lead", { type: "textarea" }) +
      field("Body paragraph", "about.body", { type: "textarea" }) +
      field("Short summary (fallback for hero/terminal)", "about.narrative", { type: "textarea" }) +
      '<div class="span-2">' + stringList("What I work on", "about.workAreas", { ph: "e.g. Computer Vision" }) + "</div>" +
      '<div class="span-2"><hr class="form-divider"/></div>' +
      '<h5 class="form-subheading span-2">Education</h5>' +
      field("Degree / specialization", "education.0.degree", { full: true }) +
      field("Institution", "education.0.institution") +
      field("Duration", "education.0.duration") +
      "</div>";
  }

  function panelIdCard() {
    return paneTitle("ID Card", "The identity badge in the hero. Social links appear on its reverse.") +
      '<div class="form-grid">' +
      field("Institute", "idCard.institute") +
      field("Institute subtitle", "idCard.instituteSub") +
      field("Institute URL", "idCard.url", { full: true }) +
      field("Name on card", "idCard.name") +
      field("Registration number", "idCard.regNo") +
      field("Status strip", "idCard.status") +
      mediaField("Portrait photo", "idCard.photo", "portraits", { accept: "image/*" }) +
      '<div class="span-2"><hr class="form-divider"/></div>' +
      '<h5 class="form-subheading span-2">Social links (blank ones are hidden)</h5>' +
      field("GitHub URL", "idCard.socials.github", { full: true }) +
      field("LinkedIn URL", "idCard.socials.linkedin", { full: true }) +
      field("Instagram URL", "idCard.socials.instagram", { full: true }) +
      field("Email", "idCard.socials.email", { full: true }) +
      "</div>";
  }

  function collectionHeader(title, sub, kind) {
    return '<div class="pane-header-row"><h4 class="pane-title">' + esc(title) + "</h4>" +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="quick-add" data-kind="' + kind + '">+ ADD</button></div>' +
      (sub ? '<p class="pane-intro" style="margin-top:-8px">' + esc(sub) + "</p>" : "");
  }

  function itemCardShell(scope, i, id, titleText, badges, bodyHtml) {
    var isOpen = !!expanded[scope][id];
    var cardCls = "adm-item-card" + (isOpen ? " is-open" : "");
    var head = '<div class="item-card-header adm-item-head" data-action="toggle" data-scope="' + scope + '" data-id="' + escAttr(id) + '">' +
      '<span class="adm-item-title">' + '<span class="adm-caret">' + (isOpen ? "\u25BE" : "\u25B8") + "</span> " +
      '<span class="adm-item-title-text">' + esc(titleText || "(untitled)") + '</span> ' + badges + "</span>" +
      '<span class="adm-item-actions">' +
      '<button type="button" class="adm-mini" data-action="list-move" data-path="' + scope + '" data-idx="' + i + '" data-dir="-1" title="Move up">\u2191</button>' +
      '<button type="button" class="adm-mini" data-action="list-move" data-path="' + scope + '" data-idx="' + i + '" data-dir="1" title="Move down">\u2193</button>' +
      '<button type="button" class="adm-mini" data-action="dup" data-path="' + scope + '" data-idx="' + i + '" title="Duplicate">\u29C9</button>' +
      '<button type="button" class="adm-mini adm-danger" data-action="del-item" data-path="' + scope + '" data-idx="' + i + '" title="Delete">\u2715</button>' +
      "</span></div>";
    var body = isOpen ? '<div class="pad-1">' + bodyHtml + "</div>" : "";
    return '<div class="' + cardCls + '">' + head + body + "</div>";
  }

  function badge(text, cls) { return '<span class="adm-badge ' + (cls || "") + '">' + esc(text) + "</span>"; }

  function panelProjects() {
    var arr = draft.projects || [];
    var cards = arr.map(function (p, i) {
      var base = "projects." + i;
      var badges = (p.published !== false ? badge("Live", "ok") : badge("Draft", "warn")) +
        (p.featured ? badge("Featured", "info") : "");
      var imgs = p.images || [];
      var imgRows = imgs.map(function (im, j) {
        var ip = base + ".images." + j;
        return '<div class="adm-mediacard">' +
          '<img class="adm-thumb" src="' + escAttr(im && im.url ? im.url : "") + '" alt="" onerror="this.style.visibility=\'hidden\'"/>' +
          '<div class="adm-mediacard-body">' +
          '<input type="text" data-bind="' + escAttr(ip + ".url") + '" value="' + escAttr(im ? im.url : "") + '" placeholder="Image URL"/>' +
          '<input type="text" data-bind="' + escAttr(ip + ".caption") + '" value="' + escAttr(im ? im.caption : "") + '" placeholder="Caption"/>' +
          '<div class="adm-mediacard-ctrls">' +
          '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(ip + ".url") + '" data-folder="projects" data-accept="image/*">UPLOAD</button>' +
          rowCtrls(base + ".images", j) + "</div></div></div>";
      }).join("");
      var ghUrl = p.githubUrl !== undefined ? p.githubUrl : (p.github || "");
      var liveUrl = p.liveUrl !== undefined ? p.liveUrl : (p.demo || "");
      var body =
        '<div class="form-grid">' +
        field("Published (visible on site)", base + ".published", { type: "checkbox" }) +
        field("Featured", base + ".featured", { type: "checkbox" }) +
        field("Slug / ID (used in the URL)", base + ".id", { hint: "Appears in #/projects/" + esc(p.id || "") }) +
        field("Title", base + ".title", { full: true }) +
        field("Card description", base + ".description", { type: "textarea" }) +
        field("Category", base + ".category") +
        field("Year", base + ".year") +
        field("Status", base + ".status", { type: "select", options: ["Completed", "In Progress", "Prototype", "Archived"] }) +
        field("Your role", base + ".role") +
        field("Tech tags (comma separated)", base + ".tags", { type: "csv", full: true, ph: "YOLO, PyTorch, OpenCV" }) +
        field("Full tech stack (comma separated)", base + ".stack", { type: "csv", full: true }) +
        field("GitHub Repository URL", base + ".githubUrl", { full: true, ph: "https://github.com/aryanbtd36/project-name (optional)" }) +
        field("Live Website / Demo URL", base + ".liveUrl", { full: true, ph: "https://aura-estates.example.com (optional)" }) +
        '<div class="span-2"><hr class="form-divider"/><h5 class="form-subheading">Case study</h5></div>' +
        field("Overview", base + ".overview", { type: "textarea" }) +
        field("Problem", base + ".problem", { type: "textarea" }) +
        field("Solution", base + ".solution", { type: "textarea" }) +
        field("Architecture", base + ".architecture", { type: "textarea" }) +
        field("Challenges", base + ".challenges", { type: "textarea" }) +
        field("Results", base + ".results", { type: "textarea" }) +
        field("Contribution", base + ".contribution", { type: "textarea" }) +
        "</div>" +
        stringList("Key features", base + ".features", { ph: "One feature per row" }) +
        '<div class="adm-subblock">' +
        subhead("Gallery images (max " + IMG_LIMIT_PROJECT + ")", addBtn(base + ".images", "image", "+ ADD IMAGE", IMG_LIMIT_PROJECT)) +
        '<div class="adm-mediagrid">' + (imgRows || '<p class="adm-empty">No images yet.</p>') + "</div></div>";
      return itemCardShell("projects", i, p.id || ("p" + i), p.title, badges, body);
    }).join("");
    return collectionHeader("Projects", "Create, edit, reorder, publish. Each project has its own case-study page.", "project") +
      '<div class="adm-list-container">' + (cards || '<p class="adm-empty">No projects yet — click ADD.</p>') + "</div>";
  }

  function panelLeadership() {
    var arr = draft.leadership || [];
    var docTypes = ["Promotion", "Recruitment", "Resignation", "Appreciation", "Offer", "Other"];
    var cards = arr.map(function (r, i) {
      var base = "leadership." + i;
      var badges = (r.published !== false ? badge("Live", "ok") : badge("Draft", "warn"));

      // Make sure mediaGallery exists and is migrated
      if (!Array.isArray(r.mediaGallery)) {
        r.mediaGallery = [];
        if (Array.isArray(r.gallery)) {
          r.gallery.forEach(function (g, gi) {
            r.mediaGallery.push({
              id: "mg-" + (gi + 1),
              type: "image",
              url: typeof g === "string" ? g : (g.url || ""),
              caption: typeof g === "string" ? "" : (g.caption || ""),
              order: gi
            });
          });
        }
        if (Array.isArray(r.videos)) {
          r.videos.forEach(function (v, vi) {
            r.mediaGallery.push({
              id: "mg-v-" + (vi + 1),
              type: "video",
              url: typeof v === "string" ? v : (v.url || ""),
              caption: typeof v === "string" ? "" : (v.caption || ""),
              order: r.mediaGallery.length
            });
          });
        }
      }

      var mediaGallery = r.mediaGallery || [];
      var photoCount = mediaGallery.filter(function (m) { return m && m.type !== "video"; }).length;
      var isPhotoMax = photoCount >= IMG_LIMIT_ROLE;

      var mediaRows = mediaGallery.map(function (m, j) {
        var mp = base + ".mediaGallery." + j;
        var isVideo = m && m.type === "video";
        var thumbHtml = isVideo
          ? '<div class="adm-thumb adm-video-thumb"><span class="adm-vid-play">&#9654;</span><span class="adm-vid-tag">VIDEO</span></div>'
          : '<img class="adm-thumb" src="' + escAttr(m && m.url ? m.url : "") + '" alt="" onerror="this.style.visibility=\'hidden\'"/>';
        var typeOpts =
          '<select data-bind="' + escAttr(mp + ".type") + '">' +
          '<option value="image"' + (!isVideo ? ' selected' : '') + '>Image</option>' +
          '<option value="video"' + (isVideo ? ' selected' : '') + '>Video</option>' +
          '</select>';

        return '<div class="adm-mediacard">' +
          thumbHtml +
          '<div class="adm-mediacard-body">' +
          '<div style="display:flex;gap:6px;align-items:center;">' +
          typeOpts +
          '<input type="text" data-bind="' + escAttr(mp + ".url") + '" value="' + escAttr(m ? m.url : "") + '" placeholder="' + (isVideo ? 'Video URL (.mp4)' : 'Image URL') + '"/>' +
          '</div>' +
          '<input type="text" data-bind="' + escAttr(mp + ".caption") + '" value="' + escAttr(m ? m.caption : "") + '" placeholder="Caption (e.g. AdVITya \'26 Operations)"/>' +
          '<div class="adm-mediacard-ctrls">' +
          '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(mp + ".url") + '" data-folder="roles" data-accept="' + (isVideo ? 'video/*' : 'image/*') + '">UPLOAD</button>' +
          rowCtrls(base + ".mediaGallery", j) + "</div></div></div>";
      }).join("");

      var docs = r.documents || [];
      var docRows = docs.map(function (d, j) {
        var dp = base + ".documents." + j;
        var opts = docTypes.map(function (o) {
          return '<option value="' + escAttr(o) + '"' + (String(d.type) === o ? " selected" : "") + ">" + esc(o) + "</option>";
        }).join("");
        var custom = docTypes.indexOf(String(d.type)) === -1 && d.type
          ? '<option value="' + escAttr(d.type) + '" selected>' + esc(d.type) + " (current)</option>" : "";
        return '<div class="adm-docrow">' +
          '<select data-bind="' + escAttr(dp + ".type") + '">' + opts + custom + "</select>" +
          '<input type="text" data-bind="' + escAttr(dp + ".title") + '" value="' + escAttr(d.title || "") + '" placeholder="Document title"/>' +
          '<input type="text" data-bind="' + escAttr(dp + ".url") + '" value="' + escAttr(d.url || "") + '" placeholder="Document image/PDF URL"/>' +
          '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(dp + ".url") + '" data-folder="documents" data-accept="image/*,application/pdf">UPLOAD</button>' +
          rowCtrls(base + ".documents", j) + "</div>";
      }).join("");

      var prog = r.roleProgression || [];
      var progRows = prog.map(function (st, j) {
        var pp = base + ".roleProgression." + j;
        return '<div class="adm-docrow">' +
          '<input type="text" data-bind="' + escAttr(pp + ".role") + '" value="' + escAttr(st.role || "") + '" placeholder="Role"/>' +
          '<input type="text" data-bind="' + escAttr(pp + ".duration") + '" value="' + escAttr(st.duration || "") + '" placeholder="Duration"/>' +
          rowCtrls(base + ".roleProgression", j) + "</div>";
      }).join("");

      var counterClass = "adm-media-counter" + (isPhotoMax ? " is-max" : "");
      var photoCounterHtml = '<span class="' + counterClass + '">Photos: ' + photoCount + ' / ' + IMG_LIMIT_ROLE + (isPhotoMax ? ' (Max reached)' : '') + '</span>';

      var addMediaControls =
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
        photoCounterHtml +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="media-add-img" data-path="' + escAttr(base + ".mediaGallery") + '"' + (isPhotoMax ? ' disabled title="Maximum of 6 photos reached"' : '') + '>+ ADD PHOTO</button>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="media-add-vid" data-path="' + escAttr(base + ".mediaGallery") + '">+ ADD VIDEO</button>' +
        '</div>';

      var body =
        '<div class="form-grid">' +
        field("Published (visible on site)", base + ".published", { type: "checkbox" }) +
        field("Slug / ID (used in the URL)", base + ".id", { hint: "#/leadership/" + esc(r.id || "") }) +
        field("Organization", base + ".organization") +
        field("Current role / title", base + ".role") +
        field("Duration", base + ".duration") +
        field("Short description (card)", base + ".description", { type: "textarea" }) +
        field("Story narrative (detail page)", base + ".storyNarrative", { type: "textarea" }) +
        "</div>" +
        '<div class="adm-subblock">' + subhead("Role progression", addBtn(base + ".roleProgression", "progression", "+ ADD STEP")) +
        '<div class="adm-list">' + (progRows || '<p class="adm-empty">None yet.</p>') + "</div></div>" +
        stringList("Responsibilities", base + ".responsibilities") +
        stringList("Achievements", base + ".achievements") +
        field("Skills developed (comma separated)", base + ".skillsDeveloped", { type: "csv", full: true }) +
        '<div class="adm-subblock">' +
        '<div class="adm-subhead"><span>Media Gallery</span>' + addMediaControls + '</div>' +
        '<div class="adm-mediagrid">' + (mediaRows || '<p class="adm-empty">No media yet. Click + Add Photo or + Add Video.</p>') + '</div></div>' +
        '<div class="adm-subblock">' + subhead("Documents (typed)", addBtn(base + ".documents", "doc", "+ ADD DOCUMENT")) +
        '<div class="adm-list">' + (docRows || '<p class="adm-empty">None yet.</p>') + "</div></div>";

      return itemCardShell("leadership", i, r.id || ("r" + i), r.role + " \u2014 " + (r.organization || ""), badges, body);
    }).join("");
    return collectionHeader("Leadership & Roles", "Each role gets a cinematic detail page with asymmetric media collage and documents.", "role") +
      '<div class="adm-list-container">' + (cards || '<p class="adm-empty">No roles yet — click ADD.</p>') + "</div>";
  }

  function panelCerts() {
    var arr = draft.certifications || [];
    var cards = arr.map(function (c, i) {
      var base = "certifications." + i;
      var badges = (c.published !== false ? badge("Live", "ok") : badge("Draft", "warn"));
      var certImg = c.imageUrl !== undefined ? c.imageUrl : (c.image || "");
      var vUrl = c.verifyUrl !== undefined ? c.verifyUrl : (c.verificationUrl || "");

      var imgPreviewHtml = certImg
        ? '<div class="adm-cert-preview-box">' +
          '<img class="adm-cert-thumb" src="' + escAttr(certImg) + '" alt="" onerror="this.style.display=\'none\'"/>' +
          '<div class="adm-cert-actions">' +
          '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(base + ".imageUrl") + '" data-folder="certs" data-accept="image/*">Replace Image</button>' +
          '<button type="button" class="btn btn--secondary btn--sm adm-danger" data-action="cert-img-remove" data-path="' + escAttr(base) + '">Remove Image</button>' +
          '</div></div>'
        : '<div class="adm-cert-preview-box">' +
          '<span class="adm-empty">No certificate image</span>' +
          '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(base + ".imageUrl") + '" data-folder="certs" data-accept="image/*">Upload Image</button>' +
          '</div>';

      var body =
        '<div class="form-grid">' +
        field("Published (visible on site)", base + ".published", { type: "checkbox" }) +
        field("Slug / ID (used in the URL)", base + ".id", { hint: "#/certifications/" + esc(c.id || "") }) +
        field("Title", base + ".title", { full: true }) +
        field("Issuer", base + ".issuer") +
        field("Credential ID", base + ".credentialId") +
        field("Date / year", base + ".date") +
        field("Verification URL", base + ".verifyUrl", { full: true, ph: "https://... (adds a Verify Credential link)" }) +
        field("Description", base + ".description", { type: "textarea" }) +
        field("Validated competencies (comma separated)", base + ".competencies", { type: "csv", full: true }) +
        '<div class="form-group span-2"><label>Certificate Image</label>' +
        '<div class="adm-media-row">' +
        '<input type="text" data-bind="' + escAttr(base + ".imageUrl") + '" value="' + escAttr(certImg) + '" placeholder="Paste image URL, or use Upload/Replace"/>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(base + ".imageUrl") + '" data-folder="certs" data-accept="image/*">UPLOAD</button>' +
        '</div>' +
        imgPreviewHtml +
        '</div>' +
        "</div>";
      return itemCardShell("certifications", i, c.id || ("c" + i), c.title, badges, body);
    }).join("");
    return collectionHeader("Certifications", "Add certificate image and verification link to showcase credentials.", "cert") +
      '<div class="adm-list-container">' + (cards || '<p class="adm-empty">No certifications yet — click ADD.</p>') + "</div>";
  }

  function panelSkills() {
    var skills = draft.skills || {};
    var cats = Object.keys(skills);
    var blocks = cats.map(function (cat, ci) {
      var list = skills[cat] || [];
      var badges = list.map(function (sk, si) {
        return '<span class="adm-skill-badge">' + esc(sk) +
          '<button type="button" class="adm-skill-del" data-action="skill-del" data-cat="' + escAttr(cat) + '" data-idx="' + si + '" title="Remove">\u2715</button></span>';
      }).join("");
      return '<div class="adm-skill-category-block">' +
        '<div class="adm-subhead"><input class="adm-cat-name" type="text" value="' + escAttr(cat) +
        '" data-action="skill-rename" data-cat="' + escAttr(cat) + '" title="Rename category"/>' +
        '<button type="button" class="adm-mini adm-danger" data-action="skill-cat-del" data-cat="' + escAttr(cat) + '" title="Delete category">\u2715</button></div>' +
        '<div class="adm-skills-badge-list">' + (badges || '<span class="adm-empty">No skills yet.</span>') + "</div>" +
        '<div class="adm-skill-add-row">' +
        '<input type="text" class="adm-skill-add-input" placeholder="Add a skill\u2026" data-catadd="' + escAttr(cat) + '"/>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="skill-add" data-cat="' + escAttr(cat) + '">ADD</button>' +
        "</div></div>";
    }).join("");
    return paneTitle("Skills", "Grouped by category. Rename a category by editing its title.") +
      '<div class="adm-skills-container">' + (blocks || '<p class="adm-empty">No categories yet.</p>') + "</div>" +
      '<div class="adm-skill-add-row" style="margin-top:16px;max-width:360px">' +
      '<input type="text" id="adm-new-cat" class="adm-skill-add-input" placeholder="New category name\u2026"/>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="skill-cat-add">ADD CATEGORY</button></div>';
  }

  function panelResume() {
    var versions = (draft.resume && draft.resume.versions) || [];
    var vRows = versions.map(function (v, j) {
      var vp = "resume.versions." + j;
      return '<div class="adm-docrow">' +
        '<input type="text" data-bind="' + escAttr(vp + ".label") + '" value="' + escAttr(v.label || "") + '" placeholder="Version label"/>' +
        '<input type="text" data-bind="' + escAttr(vp + ".url") + '" value="' + escAttr(v.url || "") + '" placeholder="File URL"/>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="' + escAttr(vp + ".url") + '" data-folder="resume" data-accept="application/pdf">UPLOAD</button>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="resume-active" data-idx="' + j + '" title="Make active">SET ACTIVE</button>' +
        rowCtrls("resume.versions", j) + "</div>";
    }).join("");
    return paneTitle("R\u00e9sum\u00e9", "The active file is served by every Download R\u00e9sum\u00e9 button.") +
      '<div class="form-grid">' +
      field("Button label", "resume.label", { full: true }) +
      mediaField("Active r\u00e9sum\u00e9 file (PDF)", "resume.activeUrl", "resume", { kind: "file", accept: "application/pdf" }) +
      "</div>" +
      '<div class="adm-subblock">' + subhead("Stored versions", addBtn("resume.versions", "version", "+ ADD VERSION")) +
      '<div class="adm-list">' + (vRows || '<p class="adm-empty">None yet.</p>') + "</div></div>";
  }

  function panelContact() {
    return paneTitle("Contact & Socials", "Blank social links are automatically hidden on the site.") +
      '<div class="form-grid">' +
      field("Heading", "contact.heading", { full: true }) +
      field("Sub text", "contact.sub", { type: "textarea", ph: "Optional supporting line under the heading" }) +
      field("Public email", "contact.email", { full: true }) +
      field("Availability line", "contact.availability", { full: true }) +
      field("Send button label", "contact.ctaLabel") +
      '<div class="span-2"><hr class="form-divider"/><h5 class="form-subheading">Social links</h5></div>' +
      field("GitHub URL", "contact.socials.github", { full: true }) +
      field("LinkedIn URL", "contact.socials.linkedin", { full: true }) +
      field("Instagram URL", "contact.socials.instagram", { full: true }) +
      "</div>";
  }

  function panelSite() {
    var links = (draft.nav && draft.nav.links) || [];
    var navRows = links.map(function (l, j) {
      var np = "nav.links." + j;
      return '<div class="adm-navrow">' +
        '<input type="text" data-bind="' + escAttr(np + ".label") + '" value="' + escAttr(l.label || "") + '" placeholder="Label"/>' +
        '<input type="text" data-bind="' + escAttr(np + ".href") + '" value="' + escAttr(l.href || "") + '" placeholder="#/link"/>' +
        '<label class="adm-check adm-inline"><input type="checkbox" data-bind="' + escAttr(np + ".visible") + '"' + (l.visible !== false ? " checked" : "") + "/> Show</label>" +
        rowCtrls("nav.links", j) + "</div>";
    }).join("");

    var sections = (draft.siteSettings && draft.siteSettings.sections) || [];
    var secRows = sections.map(function (sc, j) {
      var sp = "siteSettings.sections." + j;
      return '<div class="adm-navrow">' +
        '<input type="text" data-bind="' + escAttr(sp + ".label") + '" value="' + escAttr(sc.label || "") + '" placeholder="Label"/>' +
        '<input type="text" data-bind="' + escAttr(sp + ".key") + '" value="' + escAttr(sc.key || "") + '" placeholder="key"/>' +
        '<label class="adm-check adm-inline"><input type="checkbox" data-bind="' + escAttr(sp + ".visible") + '"' + (sc.visible !== false ? " checked" : "") + "/> Show</label>" +
        rowCtrls("siteSettings.sections", j) + "</div>";
    }).join("");

    return paneTitle("Site Settings", "Branding, navigation, homepage sections, ticker and footer.") +
      '<div class="form-grid">' +
      field("Brand logo text", "brand.logoText") +
      field("Nav CTA label", "nav.ctaLabel") +
      field("Nav CTA link", "nav.ctaHref") +
      field("Ticker separator", "ticker.separator", { ph: " \u00b7 " }) +
      field("Footer name/copyright", "siteSettings.footer.text", { full: true }) +
      field("Footer note", "siteSettings.footer.note", { full: true }) +
      "</div>" +
      '<div class="adm-subblock">' + subhead("Navigation links", addBtn("nav.links", "nav", "+ ADD LINK")) +
      '<div class="adm-list">' + (navRows || '<p class="adm-empty">None.</p>') + "</div></div>" +
      '<div class="adm-subblock">' + subhead("Homepage sections (order & visibility)", addBtn("siteSettings.sections", "section", "+ ADD")) +
      '<div class="adm-list">' + (secRows || '<p class="adm-empty">None.</p>') + "</div></div>" +
      stringList("Ticker items", "ticker.items", { ph: "e.g. PYTORCH" });
  }

  function panelMedia() {
    if (!cloudOn()) {
      return paneTitle("Media Library", "Shared cloud storage for images and files.") +
        '<div class="adm-note">Media Library is a cloud feature. In local preview mode, use the <strong>Upload</strong> button on any image field — the file is embedded directly into this browser\u2019s copy. Connect Supabase (see SETUP-ADMIN.md) to enable a shared, reusable library.</div>';
    }
    var grid = mediaCache.map(function (m) {
      return '<div class="adm-mediacard adm-libcard">' +
        '<img class="adm-thumb" src="' + escAttr(m.url) + '" alt="" onerror="this.style.visibility=\'hidden\'"/>' +
        '<div class="adm-mediacard-body">' +
        '<input type="text" readonly value="' + escAttr(m.url) + '" title="' + escAttr(m.url) + '"/>' +
        '<div class="adm-mediacard-ctrls">' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="copy" data-url="' + escAttr(m.url) + '">COPY URL</button>' +
        '<button type="button" class="adm-mini adm-danger" data-action="media-remove" data-path="' + escAttr(m.path) + '" title="Delete">\u2715</button>' +
        "</div></div></div>";
    }).join("");
    return '<div class="pane-header-row"><h4 class="pane-title">Media Library</h4>' +
      '<span><button type="button" class="btn btn--secondary btn--sm" data-action="media-refresh">REFRESH</button> ' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="upload" data-target="__library__" data-folder="library" data-accept="image/*">UPLOAD</button></span></div>' +
      '<p class="pane-intro" style="margin-top:-8px">Uploaded files are world-readable and reusable across the site. Copy a URL and paste it into any image field.</p>' +
      '<div class="adm-mediagrid">' + (grid || '<p class="adm-empty">No media yet — click UPLOAD.</p>') + "</div>";
  }

  function panelSecurity() {
    var conn = cloudOn()
      ? '<div class="adm-note ok"><strong>Cloud connected.</strong> ' + esc(window.cms.statusReason || "Connected.") +
        " Writes are authorized server-side by Supabase RLS.</div>"
      : '<div class="adm-note"><strong>Local preview mode.</strong> ' + esc((window.cms && window.cms.statusReason) || "Supabase not configured.") +
        " Edits are stored only in this browser. See SETUP-ADMIN.md to go live.</div>";
    var authLine = cloudOn()
      ? "You are signed in with a verified owner session."
      : "You unlocked local preview editing on this device.";
    return paneTitle("Security & Session") + conn +
      '<p class="pane-intro">' + esc(authLine) + "</p>" +
      '<div class="adm-note">The Owner Access Key is your Supabase account password and is validated on the server. It is never stored in this site\u2019s code or shown here. To change it, use your Supabase dashboard (Authentication \u2192 Users) as described in SETUP-ADMIN.md.</div>' +
      '<div class="adm-quick" style="margin:14px 0">' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="logout">LOG OUT</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="reset">RESET TO DEFAULTS</button>' +
      "</div>" +
      '<hr class="form-divider"/>' +
      '<h5 class="form-subheading">Advanced \u00b7 backup</h5>' +
      '<p class="pane-intro">Export a full backup of your content, or restore one. Import replaces the current working draft.</p>' +
      '<div class="adm-quick">' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="export-json">EXPORT BACKUP (JSON)</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="import-json">IMPORT BACKUP (JSON)</button>' +
      "</div>";
  }

  var PANELS = {
    dashboard: { label: "Dashboard", group: "OVERVIEW", render: panelDashboard },
    hero: { label: "Hero", group: "CONTENT", render: panelHero },
    about: { label: "About", group: "CONTENT", render: panelAbout },
    idcard: { label: "ID Card", group: "CONTENT", render: panelIdCard },
    projects: { label: "Projects", group: "COLLECTIONS", render: panelProjects },
    leadership: { label: "Leadership & Roles", group: "COLLECTIONS", render: panelLeadership },
    certifications: { label: "Certifications", group: "COLLECTIONS", render: panelCerts },
    skills: { label: "Skills", group: "COLLECTIONS", render: panelSkills },
    resume: { label: "R\u00e9sum\u00e9", group: "ASSETS", render: panelResume },
    media: { label: "Media Library", group: "ASSETS", render: panelMedia },
    contact: { label: "Contact & Socials", group: "SITE", render: panelContact },
    site: { label: "Site Settings", group: "SITE", render: panelSite },
    security: { label: "Security", group: "SYSTEM", render: panelSecurity }
  };
  var PANEL_ORDER = ["dashboard", "hero", "about", "idcard", "projects", "leadership",
    "certifications", "skills", "resume", "media", "contact", "site", "security"];

  /* ------------------------------ shell -------------------------------- */

  function injectStyles() {
    if (document.getElementById("admin-cms-styles")) return;
    var css = document.createElement("style");
    css.id = "admin-cms-styles";
    css.textContent = [
      "#admin-stage{flex:1 1 0%;display:flex;flex-direction:column;min-height:0;overflow:hidden;}",
      ".admin-sidebar .adm-side-label{font-family:var(--font-mono);font-size:9px;letter-spacing:.14em;color:var(--color-text-faint);margin:12px 6px 4px;text-transform:uppercase;}",
      ".admin-sidebar .adm-side-label:first-child{margin-top:0;}",
      ".adm-login-wrap{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;overflow-y:auto;}",
      ".adm-login-card{width:min(400px,100%);background:rgba(15,17,22,.7);border:1px solid var(--color-hairline);border-radius:var(--radius-card);padding:28px;text-align:center;box-sizing:border-box;}",
      ".adm-login-card h3{font-family:var(--font-sans);font-size:var(--fs-lg);color:#fff;margin-bottom:6px;}",
      ".adm-login-card p{font-family:var(--font-sans);font-size:var(--fs-xs);color:var(--color-text-muted);margin-bottom:18px;}",
      ".adm-login-card input{width:100%;background:var(--color-surface);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);color:#fff;font-family:var(--font-mono);font-size:var(--fs-sm);padding:.7rem .9rem;outline:none;text-align:center;letter-spacing:.15em;box-sizing:border-box;}",
      ".adm-login-card input:focus{border-color:rgba(79,147,214,.7);box-shadow:0 0 10px rgba(79,147,214,.2);}",
      ".adm-login-err{color:var(--color-red);font-family:var(--font-mono);font-size:var(--fs-2xs);min-height:16px;margin-top:10px;}",
      ".adm-login-card .btn{width:100%;margin-top:14px;}",
      ".adm-hint{font-family:var(--font-sans);font-size:var(--fs-2xs);color:var(--color-text-faint);margin-top:2px;}",
      ".adm-check{flex-direction:row!important;align-items:center;gap:8px;color:var(--color-text)!important;font-family:var(--font-mono);font-size:var(--fs-2xs);letter-spacing:.04em;text-transform:none!important;cursor:pointer;}",
      ".adm-check input{width:15px;height:15px;accent-color:var(--color-blue-bright);flex-shrink:0;}",
      ".adm-check.adm-inline{white-space:nowrap;}",
      ".form-group select{background:var(--color-surface);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);color:#fff;font-family:var(--font-mono);font-size:var(--fs-sm);padding:.6rem .8rem;outline:none;max-width:100%;box-sizing:border-box;}",
      ".adm-media-row{display:flex;gap:8px;flex-wrap:wrap;}",
      ".adm-media-row input{flex:1 1 180px;min-width:0;background:var(--color-surface);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);color:#fff;font-family:var(--font-mono);font-size:var(--fs-xs);padding:.55rem .7rem;outline:none;box-sizing:border-box;}",
      ".adm-media-preview{margin-top:8px;max-height:120px;border-radius:var(--radius-sm);border:1px solid var(--color-hairline);max-width:100%;object-fit:contain;}",
      ".adm-media-link{display:inline-block;margin-top:8px;font-family:var(--font-mono);font-size:var(--fs-2xs);color:var(--color-blue-bright);word-break:break-all;}",
      ".adm-subblock{margin-top:18px;}",
      ".adm-subhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;font-family:var(--font-mono);font-size:var(--fs-2xs);font-weight:700;color:var(--color-gold);letter-spacing:.04em;flex-wrap:wrap;}",
      ".adm-list{display:flex;flex-direction:column;gap:8px;}",
      ".adm-litem{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}",
      ".adm-litem>input{flex:1 1 180px;min-width:0;background:var(--color-surface);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);color:#fff;font-family:var(--font-sans);font-size:var(--fs-xs);padding:.5rem .7rem;outline:none;box-sizing:border-box;}",
      ".adm-litem-ctrls{display:flex;gap:4px;flex-shrink:0;}",
      ".adm-mini{font-family:var(--font-mono);font-size:var(--fs-2xs);color:var(--color-text-muted);border:1px solid var(--color-hairline);border-radius:4px;padding:3px 7px;background:var(--color-surface);transition:all .15s;flex-shrink:0;}",
      ".adm-mini:hover{color:#fff;border-color:var(--color-blue-bright);}",
      ".adm-mini.adm-danger:hover{color:#fff;background:var(--color-red);border-color:var(--color-red);}",
      ".adm-docrow,.adm-navrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}",
      ".adm-docrow>input,.adm-docrow>select,.adm-navrow>input{flex:1 1 130px;min-width:0;background:var(--color-surface);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);color:#fff;font-family:var(--font-sans);font-size:var(--fs-xs);padding:.5rem .7rem;outline:none;box-sizing:border-box;}",
      ".adm-mediagrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr));gap:10px;}",
      ".adm-mediacard{display:flex;gap:10px;background:rgba(20,22,29,.5);border:1px solid var(--color-hairline);border-radius:var(--radius-md);padding:8px;min-width:0;max-width:100%;box-sizing:border-box;}",
      ".adm-mediacard.adm-libcard{flex-direction:column;}",
      ".adm-thumb{width:64px;height:64px;object-fit:cover;border-radius:var(--radius-sm);border:1px solid var(--color-hairline);background:#0c0d11;flex-shrink:0;}",
      ".adm-libcard .adm-thumb{width:100%;height:110px;}",
      ".adm-mediacard-body{flex:1 1 0%;display:flex;flex-direction:column;gap:6px;min-width:0;}",
      ".adm-mediacard-body input{background:var(--color-surface);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);color:#fff;font-family:var(--font-mono);font-size:var(--fs-2xs);padding:.4rem .55rem;outline:none;min-width:0;max-width:100%;box-sizing:border-box;}",
      ".adm-mediacard-ctrls{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}",
      ".adm-video-thumb{background:#040507;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--color-blue-bright);font-size:1.1rem;}",
      ".adm-vid-play{font-size:14px;color:var(--color-blue-bright);}",
      ".adm-vid-tag{font-family:var(--font-mono);font-size:8px;font-weight:700;color:var(--color-text-faint);letter-spacing:.06em;}",
      ".adm-item-head{cursor:pointer;user-select:none;height:auto;min-height:44px;padding-inline:12px;padding-block:8px;box-sizing:border-box;}",
      ".adm-item-title{display:flex;align-items:center;gap:8px;color:var(--color-text);text-transform:none;font-family:var(--font-sans);font-weight:600;min-width:0;flex:1 1 auto;overflow:hidden;}",
      ".adm-item-title-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:min(420px,60vw);font-size:var(--fs-xs);color:#fff;}",
      ".adm-caret{color:var(--color-blue-bright);font-size:11px;flex-shrink:0;}",
      ".adm-item-actions{display:flex;gap:4px;flex-shrink:0;margin-left:auto;}",
      ".adm-badge{font-family:var(--font-mono);font-size:9px;font-weight:700;letter-spacing:.06em;padding:2px 6px;border-radius:4px;border:1px solid var(--color-hairline);color:var(--color-text-muted);text-transform:uppercase;flex-shrink:0;}",
      ".adm-badge.ok{color:#27c93f;border-color:rgba(39,201,63,.4);}",
      ".adm-badge.warn{color:var(--color-gold);border-color:rgba(216,169,79,.4);}",
      ".adm-badge.info{color:var(--color-blue-bright);border-color:rgba(79,147,214,.4);}",
      ".adm-stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:12px;margin-bottom:8px;}",
      ".adm-stat{text-align:left;background:rgba(20,22,29,.5);border:1px solid var(--color-hairline);border-radius:var(--radius-md);padding:16px;display:flex;flex-direction:column;gap:4px;transition:border-color .15s;min-width:0;}",
      ".adm-stat:hover{border-color:var(--color-blue-bright);}",
      ".adm-stat-n{font-family:var(--font-sans);font-size:1.6rem;font-weight:700;color:#fff;}",
      ".adm-stat-l{font-family:var(--font-mono);font-size:var(--fs-2xs);color:var(--color-text-muted);letter-spacing:.04em;}",
      ".adm-quick{display:flex;flex-wrap:wrap;gap:8px;}",
      ".adm-note{background:rgba(20,22,29,.5);border:1px solid var(--color-hairline);border-left:3px solid var(--color-text-faint);border-radius:var(--radius-sm);padding:12px 14px;font-family:var(--font-sans);font-size:var(--fs-xs);color:var(--color-text-muted);line-height:1.55;margin-bottom:14px;word-break:break-word;}",
      ".adm-note.ok{border-left-color:#27c93f;}",
      ".adm-note strong{color:#fff;}",
      ".adm-empty{font-family:var(--font-sans);font-size:var(--fs-xs);color:var(--color-text-faint);font-style:italic;}",
      ".adm-cat-name{background:transparent;border:1px solid transparent;color:var(--color-blue-bright);font-family:var(--font-mono);font-size:var(--fs-xs);font-weight:700;padding:4px 6px;border-radius:4px;outline:none;flex:1 1 120px;min-width:0;}",
      ".adm-cat-name:hover,.adm-cat-name:focus{border-color:var(--color-hairline);background:var(--color-surface);}",
      ".admin-modal-footer .adm-mode{font-family:var(--font-mono);font-size:var(--fs-2xs);color:var(--color-text-faint);margin-right:6px;}",
      ".adm-cert-preview-box{display:flex;align-items:center;gap:12px;padding:8px 12px;background:rgba(0,0,0,0.3);border:1px solid var(--color-hairline);border-radius:var(--radius-sm);margin-top:8px;}",
      ".adm-cert-thumb{width:80px;height:56px;object-fit:contain;background:#000;border:1px solid var(--color-hairline);border-radius:var(--radius-sm);flex-shrink:0;}",
      ".adm-cert-actions{display:flex;gap:8px;flex-wrap:wrap;}",
      ".adm-media-counter{font-family:var(--font-mono);font-size:var(--fs-2xs);font-weight:700;color:var(--color-blue-bright);letter-spacing:0.04em;margin-right:8px;}",
      ".adm-media-counter.is-max{color:var(--color-gold);}"
    ].join("");
    document.head.appendChild(css);
  }

  function buildShell(mountEl) {
    if (built) return;
    injectStyles();
    mountEl.innerHTML =
      '<div class="admin-modal-overlay" id="admin-modal" aria-hidden="true" role="dialog" aria-modal="true">' +
      '<div class="admin-modal-container">' +
      '<div class="admin-modal-header">' +
      '<h3 class="admin-title">// CONTENT CONTROL PANEL</h3>' +
      '<button class="admin-close-btn" data-action="close" aria-label="Close admin panel">&times;</button>' +
      "</div>" +
      '<div id="admin-stage"></div>' +
      "</div></div>" +
      '<input type="file" id="adm-file-input" style="display:none"/>' +
      '<input type="file" id="adm-json-input" accept=".json,application/json" style="display:none"/>';

    var overlay = document.getElementById("admin-modal");
    // Delegated binding for every field.
    overlay.addEventListener("input", onBind);
    overlay.addEventListener("change", onBind);
    // Delegated actions.
    overlay.addEventListener("click", onAction);
    // Login: Enter to submit; Escape to close.
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target && e.target.id === "adm-login-key") {
        e.preventDefault(); submitLogin();
      }
      if (e.key === "Escape") { e.preventDefault(); window.closeAdminPanel(); }
    });

    document.getElementById("adm-file-input").addEventListener("change", onFilePicked);
    document.getElementById("adm-json-input").addEventListener("change", onJsonPicked);
    built = true;
  }

  /* ------------------------------ views -------------------------------- */

  function renderLogin() {
    var stage = document.getElementById("admin-stage");
    var hint = cloudOn()
      ? "Enter your Owner Access Key. It is verified securely on the server."
      : "Local preview mode \u2014 enter the local preview key to edit this browser\u2019s copy.";
    stage.innerHTML =
      '<div class="adm-login-wrap"><div class="adm-login-card">' +
      "<h3>Owner Access</h3><p>" + esc(hint) + "</p>" +
      '<input type="password" id="adm-login-key" autocomplete="current-password" placeholder="ACCESS KEY" aria-label="Owner access key"/>' +
      '<div class="adm-login-err" id="adm-login-err" role="alert"></div>' +
      '<button type="button" class="btn btn--primary" data-action="login">AUTHENTICATE</button>' +
      "</div></div>";
    setTimeout(function () { var i = document.getElementById("adm-login-key"); if (i) i.focus(); }, 120);
  }

  function renderAuthed() {
    var stage = document.getElementById("admin-stage");
    var groups = [];
    var lastGroup = null;
    var sidebar = "";
    PANEL_ORDER.forEach(function (key) {
      var p = PANELS[key];
      if (p.group !== lastGroup) {
        sidebar += '<div class="adm-side-label">' + esc(p.group) + "</div>";
        lastGroup = p.group;
      }
      sidebar += '<button type="button" class="admin-tab-btn' + (key === activePanel ? " active" : "") +
        '" data-action="panel" data-panel="' + key + '">' + esc(p.label) + "</button>";
    });
    sidebar += '<div class="admin-sidebar-actions">' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="reset">RESET DEFAULTS</button>' +
      '<button type="button" class="btn btn--cta btn--sm" data-action="logout">LOG OUT</button></div>';

    var footer = cloudOn()
      ? '<span class="adm-mode">Cloud</span>' +
        '<button type="button" class="btn btn--secondary" data-action="save">SAVE DRAFT</button>' +
        '<button type="button" class="btn btn--primary" data-action="publish">PUBLISH LIVE</button>'
      : '<span class="adm-mode">Local</span>' +
        '<button type="button" class="btn btn--primary" data-action="save">SAVE CHANGES</button>';

    stage.innerHTML =
      '<div class="admin-modal-body">' +
      '<nav class="admin-sidebar" aria-label="Admin sections">' + sidebar + "</nav>" +
      '<main class="admin-content-pane" id="admin-pane"></main>' +
      "</div>" +
      '<div class="admin-modal-footer">' +
      '<span class="admin-status-msg" id="admin-status-msg"></span>' +
      '<div class="admin-footer-right">' + footer + "</div>" +
      "</div>";
    renderActivePanel();
  }

  function renderActivePanel() {
    var pane = document.getElementById("admin-pane");
    if (!pane) return;
    var p = PANELS[activePanel] || PANELS.dashboard;
    pane.innerHTML = p.render();
    pane.scrollTop = 0;
    // Reflect active state in sidebar.
    var overlay = document.getElementById("admin-modal");
    overlay.querySelectorAll(".admin-tab-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-panel") === activePanel);
    });
    if (activePanel === "media" && cloudOn() && !mediaCache.length) loadMedia();
  }

  function showStatus(text, isError) {
    var el = document.getElementById("admin-status-msg");
    if (!el) return;
    el.textContent = text;
    el.className = "admin-status-msg " + (isError ? "error" : "success");
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      el.textContent = ""; el.className = "admin-status-msg";
    }, 4500);
  }

  /* --------------------------- binding / actions ------------------------ */

  function onBind(e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    // Skill category rename commits on blur/change only (renaming on every
    // keystroke would re-render and steal focus).
    if (el.getAttribute("data-action") === "skill-rename") {
      if (e.type === "change") renameSkillCat(el.getAttribute("data-cat"), el.value.trim());
      return;
    }
    var path = el.getAttribute("data-bind");
    if (!path || !draft) return;
    var type = el.getAttribute("data-type") || "";
    var val;
    if (el.type === "checkbox") val = el.checked;
    else if (type === "number") val = el.value === "" ? "" : Number(el.value);
    else if (type === "csv") val = el.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    else val = el.value;
    setByPath(draft, path, val);

    // Sync field aliases for seamless compatibility
    if (path.indexOf("projects.") === 0) {
      if (path.indexOf(".githubUrl") !== -1) setByPath(draft, path.replace(".githubUrl", ".github"), val);
      else if (path.indexOf(".github") !== -1) setByPath(draft, path.replace(".github", ".githubUrl"), val);
      if (path.indexOf(".liveUrl") !== -1) setByPath(draft, path.replace(".liveUrl", ".demo"), val);
      else if (path.indexOf(".demo") !== -1) setByPath(draft, path.replace(".demo", ".liveUrl"), val);
    } else if (path.indexOf("certifications.") === 0) {
      if (path.indexOf(".imageUrl") !== -1) setByPath(draft, path.replace(".imageUrl", ".image"), val);
      else if (path.indexOf(".image") !== -1) setByPath(draft, path.replace(".image", ".imageUrl"), val);
      if (path.indexOf(".verifyUrl") !== -1) setByPath(draft, path.replace(".verifyUrl", ".verificationUrl"), val);
      else if (path.indexOf(".verificationUrl") !== -1) setByPath(draft, path.replace(".verificationUrl", ".verifyUrl"), val);
    }
  }

  function onAction(e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var a = btn.getAttribute("data-action");
    if (a !== "toggle") e.stopPropagation();

    switch (a) {
      case "close": window.closeAdminPanel(); return;
      case "login": submitLogin(); return;
      case "logout": doLogout(); return;
      case "reset": doReset(); return;
      case "save": commit(false); return;
      case "publish": commit(true); return;
      case "panel":
        activePanel = btn.getAttribute("data-panel"); renderActivePanel(); return;
      case "quick-add": {
        var kind = btn.getAttribute("data-kind");
        if (kind === "project") { draft.projects = draft.projects || []; var np = newProject(); draft.projects.push(np); expanded.projects[np.id] = true; activePanel = "projects"; }
        else if (kind === "role") { draft.leadership = draft.leadership || []; var nr = newRole(); draft.leadership.push(nr); expanded.leadership[nr.id] = true; activePanel = "leadership"; }
        else if (kind === "cert") { draft.certifications = draft.certifications || []; var nc = newCert(); draft.certifications.push(nc); expanded.certifications[nc.id] = true; activePanel = "certifications"; }
        renderActivePanel(); return;
      }
      case "toggle": {
        var scope = btn.getAttribute("data-scope");
        var id = btn.getAttribute("data-id");
        expanded[scope][id] = !expanded[scope][id];
        renderActivePanel(); return;
      }
      case "list-add": {
        var lp = btn.getAttribute("data-path");
        var lk = btn.getAttribute("data-kind");
        var lim = btn.getAttribute("data-limit");
        var arr = getByPath(draft, lp);
        if (!Array.isArray(arr)) { setByPath(draft, lp, []); arr = getByPath(draft, lp); }
        if (lim && arr.length >= Number(lim)) { showStatus("Limit reached: max " + lim + " here.", true); return; }
        arr.push(templateFor(lk)); renderActivePanel(); return;
      }
      case "media-add-img": {
        var mlp = btn.getAttribute("data-path");
        var marr = getByPath(draft, mlp);
        if (!Array.isArray(marr)) { setByPath(draft, mlp, []); marr = getByPath(draft, mlp); }
        var photoCount = marr.filter(function (m) { return m && m.type !== "video"; }).length;
        if (photoCount >= IMG_LIMIT_ROLE) {
          showStatus("Maximum of " + IMG_LIMIT_ROLE + " photos reached.", true);
          return;
        }
        marr.push({ id: uniqueId(marr, "mg"), type: "image", url: "", caption: "", order: marr.length });
        renderActivePanel();
        return;
      }
      case "media-add-vid": {
        var vlp = btn.getAttribute("data-path");
        var varr = getByPath(draft, vlp);
        if (!Array.isArray(varr)) { setByPath(draft, vlp, []); varr = getByPath(draft, vlp); }
        varr.push({ id: uniqueId(varr, "mg"), type: "video", url: "", caption: "", order: varr.length });
        renderActivePanel();
        return;
      }
      case "cert-img-remove": {
        var cp = btn.getAttribute("data-path");
        setByPath(draft, cp + ".imageUrl", "");
        setByPath(draft, cp + ".image", "");
        renderActivePanel();
        return;
      }
      case "list-del": {
        var dp = btn.getAttribute("data-path");
        var di = Number(btn.getAttribute("data-idx"));
        var da = getByPath(draft, dp);
        if (Array.isArray(da)) { da.splice(di, 1); renderActivePanel(); } return;
      }
      case "list-move": {
        var mp = btn.getAttribute("data-path");
        var mi = Number(btn.getAttribute("data-idx"));
        var dir = Number(btn.getAttribute("data-dir"));
        var ma = getByPath(draft, mp);
        if (Array.isArray(ma)) {
          var ni = mi + dir;
          if (ni >= 0 && ni < ma.length) { var t = ma[mi]; ma[mi] = ma[ni]; ma[ni] = t; renderActivePanel(); }
        } return;
      }
      case "del-item": {
        var ip = btn.getAttribute("data-path");
        var ii = Number(btn.getAttribute("data-idx"));
        var ia = getByPath(draft, ip);
        if (Array.isArray(ia) && ia[ii]) {
          if (!confirm('Delete "' + (ia[ii].title || ia[ii].role || ia[ii].id || "this item") + '"? This cannot be undone until you cancel without saving.')) return;
          ia.splice(ii, 1); renderActivePanel();
        } return;
      }
      case "dup": {
        var up = btn.getAttribute("data-path");
        var ui = Number(btn.getAttribute("data-idx"));
        var ua = getByPath(draft, up);
        if (Array.isArray(ua) && ua[ui]) {
          var copy = deepCopy(ua[ui]);
          if (copy.id) copy.id = uniqueId(ua, copy.id + "-copy");
          if (copy.title) copy.title += " (Copy)";
          copy.published = false;
          ua.splice(ui + 1, 0, copy); renderActivePanel();
        } return;
      }
      case "skill-add": {
        var cat = btn.getAttribute("data-cat");
        var inp = document.querySelector('.adm-skill-add-input[data-catadd="' + cssEsc(cat) + '"]');
        var v = inp ? inp.value.trim() : "";
        if (v) { draft.skills[cat] = draft.skills[cat] || []; draft.skills[cat].push(v); renderActivePanel(); } return;
      }
      case "skill-del": {
        var sc = btn.getAttribute("data-cat");
        var sidx = Number(btn.getAttribute("data-idx"));
        if (draft.skills[sc]) { draft.skills[sc].splice(sidx, 1); renderActivePanel(); } return;
      }
      case "skill-cat-add": {
        var ni2 = document.getElementById("adm-new-cat");
        var name = ni2 ? ni2.value.trim() : "";
        if (name && !draft.skills[name]) { draft.skills = draft.skills || {}; draft.skills[name] = []; renderActivePanel(); } return;
      }
      case "skill-cat-del": {
        var cd = btn.getAttribute("data-cat");
        if (draft.skills[cd] && confirm('Delete category "' + cd + '" and its skills?')) { delete draft.skills[cd]; renderActivePanel(); } return;
      }
      case "resume-active": {
        var rj = Number(btn.getAttribute("data-idx"));
        var vs = (draft.resume && draft.resume.versions) || [];
        if (vs[rj] && vs[rj].url) { draft.resume.activeUrl = vs[rj].url; renderActivePanel(); showStatus("Active r\u00e9sum\u00e9 updated."); } return;
      }
      case "upload": {
        pendingUpload = { target: btn.getAttribute("data-target"), folder: btn.getAttribute("data-folder") || "misc" };
        var fi = document.getElementById("adm-file-input");
        fi.setAttribute("accept", btn.getAttribute("data-accept") || "image/*");
        fi.value = ""; fi.click(); return;
      }
      case "copy": {
        var url = btn.getAttribute("data-url");
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { showStatus("URL copied to clipboard."); });
        return;
      }
      case "media-refresh": loadMedia(true); return;
      case "media-remove": {
        var rp = btn.getAttribute("data-path");
        if (confirm("Delete this file from cloud storage permanently?")) {
          window.cms.removeMedia(rp).then(function (ok) {
            showStatus(ok ? "File deleted." : "Delete failed.", !ok);
            loadMedia(true);
          });
        } return;
      }
      case "export-json": exportBackup(); return;
      case "import-json": document.getElementById("adm-json-input").click(); return;
    }
  }

  function cssEsc(s) { return String(s).replace(/["\\]/g, "\\$&"); }

  function renameSkillCat(oldName, newName) {
    if (!draft || !draft.skills) return;
    if (!newName || newName === oldName) { renderActivePanel(); return; }
    if (draft.skills[newName] != null) {
      showStatus("A category named \u201c" + newName + "\u201d already exists.", true);
      renderActivePanel(); return;
    }
    // Rebuild preserving key order, swapping just the renamed key.
    var rebuilt = {};
    Object.keys(draft.skills).forEach(function (k) {
      rebuilt[k === oldName ? newName : k] = draft.skills[k];
    });
    draft.skills = rebuilt;
    renderActivePanel();
  }

  /* ------------------------------ auth --------------------------------- */

  function submitLogin() {
    var input = document.getElementById("adm-login-key");
    var errEl = document.getElementById("adm-login-err");
    var key = input ? input.value : "";
    if (!key) { if (errEl) errEl.textContent = "Enter your access key."; return; }
    if (errEl) errEl.textContent = "";

    if (cloudOn()) {
      if (errEl) errEl.textContent = "Verifying\u2026";
      window.cms.signIn(key).then(function (res) {
        if (res && res.ok) { sessionStorage.setItem("admin_session", "active"); enterDashboard(); }
        else { if (errEl) errEl.textContent = (res && res.error) ? res.error : "Access denied."; if (input) { input.value = ""; input.focus(); } }
      });
    } else {
      if (key === LOCAL_PREVIEW_PHRASE) {
        sessionStorage.setItem("admin_session", "active"); enterDashboard();
      } else {
        if (errEl) errEl.textContent = "Invalid key (local preview mode).";
        if (input) { input.value = ""; input.focus(); }
      }
    }
  }

  function enterDashboard() {
    authed = true;
    draft = deepCopy(window.store.getState());
    activePanel = "dashboard";
    renderAuthed();
    // In cloud mode, continue any saved work-in-progress draft.
    if (cloudOn()) {
      window.cms.fetchDraft().then(function (d) {
        if (d && typeof d === "object") {
          draft = deepMerge(deepCopy(window.SITE_CONFIG), d);
          renderActivePanel();
          showStatus("Loaded your saved draft.");
        }
      });
    }
  }

  function deepMerge(base, override) {
    var out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(override || {}).forEach(function (k) {
      var ov = override[k];
      if (ov === null || ov === undefined) return;
      out[k] = ov;
    });
    return out;
  }

  function doLogout() {
    sessionStorage.removeItem("admin_session");
    if (cloudOn()) { window.cms.signOut(); }
    authed = false; draft = null;
    window.closeAdminPanel();
  }

  function doReset() {
    if (!confirm("Reset ALL content to the built-in defaults? This discards your current edits in this panel.")) return;
    draft = deepCopy(window.SITE_CONFIG);
    renderActivePanel();
    showStatus("Reverted to defaults (not yet saved).");
  }

  /* ---------------------------- save / commit --------------------------- */

  function resequence() {
    ["projects", "leadership", "certifications"].forEach(function (key) {
      (draft[key] || []).forEach(function (it, i) { it.order = i + 1; });
    });
  }

  function validateDraft() {
    var errs = [];
    [["projects", "title"], ["leadership", "role"], ["certifications", "title"]].forEach(function (pair) {
      var key = pair[0], titleField = pair[1];
      var seen = {};
      (draft[key] || []).forEach(function (it, i) {
        if (!it.id || !slugify(it.id)) { it.id = slugify(it[titleField] || (key + "-" + (i + 1))); }
        it.id = slugify(it.id);
        if (seen[it.id]) errs.push('Duplicate ID "' + it.id + '" in ' + key + " \u2014 make it unique.");
        seen[it.id] = true;
      });
    });
    (draft.projects || []).forEach(function (p) {
      if ((p.images || []).length > IMG_LIMIT_PROJECT) errs.push('Project "' + (p.title || p.id) + '" exceeds ' + IMG_LIMIT_PROJECT + " images.");
    });
    (draft.leadership || []).forEach(function (r) {
      var mg = r.mediaGallery || [];
      var photos = mg.filter(function (m) { return m && m.type !== "video"; });
      if (photos.length > IMG_LIMIT_ROLE) {
        errs.push('Role "' + (r.role || r.id) + '" exceeds ' + IMG_LIMIT_ROLE + " photos.");
      }
    });
    return errs;
  }

  function commit(publish) {
    var errs = validateDraft();
    if (errs.length) { showStatus(errs[0], true); return; }
    resequence();

    // Ensure aliases are synchronized
    (draft.projects || []).forEach(function (p) {
      p.githubUrl = p.githubUrl || p.github || "";
      p.liveUrl = p.liveUrl || p.demo || "";
      p.github = p.githubUrl;
      p.demo = p.liveUrl;
    });
    (draft.certifications || []).forEach(function (c) {
      c.imageUrl = c.imageUrl || c.image || "";
      c.verifyUrl = c.verifyUrl || c.verificationUrl || "";
      c.image = c.imageUrl;
      c.verificationUrl = c.verifyUrl;
    });
    (draft.leadership || []).forEach(function (r) {
      var mg = r.mediaGallery || [];
      r.gallery = mg.filter(function (m) { return m && m.type !== "video"; }).map(function (m) { return { url: m.url, caption: m.caption }; });
      r.videos = mg.filter(function (m) { return m && m.type === "video"; }).map(function (m) { return { url: m.url, caption: m.caption }; });
    });

    var snapshot = deepCopy(draft);
    snapshot.schemaVersion = (window.SITE_CONFIG && window.SITE_CONFIG.schemaVersion) || 4;
    window.store.replaceState(snapshot, true); // live site + local cache update now

    if (cloudOn()) {
      showStatus(publish ? "Publishing\u2026" : "Saving draft\u2026");
      var op = publish ? window.cms.publish(snapshot) : window.cms.saveDraft(snapshot);
      op.then(function (ok) {
        showStatus(
          ok ? (publish ? "Published live \u2014 visitors now see these changes." : "Draft saved to the cloud.")
             : "Cloud write failed \u2014 saved to this browser only.",
          !ok
        );
      });
    } else {
      showStatus(publish ? "Saved (local preview \u2014 live in this browser)." : "Draft saved locally.");
    }
    draft = deepCopy(snapshot);
    if (activePanel === "dashboard") renderActivePanel();
  }

  /* ------------------------------ media -------------------------------- */

  function onFilePicked(e) {
    var file = e.target.files && e.target.files[0];
    if (!file || !pendingUpload) return;
    var target = pendingUpload.target;
    var folder = pendingUpload.folder;
    pendingUpload = null;

    if (cloudOn()) {
      showStatus("Uploading\u2026");
      window.cms.uploadMedia(file, folder).then(function (res) {
        if (res && res.ok) {
          if (target && target !== "__library__") {
            setByPath(draft, target, res.url);
            if (target.indexOf("certifications.") === 0) {
              if (target.indexOf(".imageUrl") !== -1) setByPath(draft, target.replace(".imageUrl", ".image"), res.url);
              else if (target.indexOf(".image") !== -1) setByPath(draft, target.replace(".image", ".imageUrl"), res.url);
            }
          }
          showStatus("Uploaded.");
          if (activePanel === "media") loadMedia(true); else renderActivePanel();
        } else {
          showStatus((res && res.error) ? res.error : "Upload failed.", true);
        }
      });
    } else {
      // Local preview: embed as a data URL (guard large files — they bloat localStorage).
      if (file.size > 3 * 1024 * 1024) {
        showStatus("File too large for local mode (>3MB). Connect Supabase or paste a URL.", true);
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        if (target && target !== "__library__") {
          setByPath(draft, target, ev.target.result);
          if (target.indexOf("certifications.") === 0) {
            if (target.indexOf(".imageUrl") !== -1) setByPath(draft, target.replace(".imageUrl", ".image"), ev.target.result);
            else if (target.indexOf(".image") !== -1) setByPath(draft, target.replace(".image", ".imageUrl"), ev.target.result);
          }
        }
        showStatus("Embedded (local). Remember to Save.");
        renderActivePanel();
      };
      reader.onerror = function () { showStatus("Could not read file.", true); };
      reader.readAsDataURL(file);
    }
  }

  function loadMedia(force) {
    if (!cloudOn()) return;
    if (mediaCache.length && !force) return;
    window.cms.listMedia("library").then(function (list) {
      mediaCache = list || [];
      if (activePanel === "media") renderActivePanel();
    });
  }

  function onJsonPicked(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== "object") throw new Error("Not an object");
        draft = deepMerge(deepCopy(window.SITE_CONFIG), parsed);
        // Normalize schema
        if (draft.projects) {
          draft.projects.forEach(function (p) {
            p.githubUrl = p.githubUrl || p.github || "";
            p.liveUrl = p.liveUrl || p.demo || "";
            p.github = p.githubUrl;
            p.demo = p.liveUrl;
          });
        }
        if (draft.certifications) {
          draft.certifications.forEach(function (c) {
            c.imageUrl = c.imageUrl || c.image || "";
            c.verifyUrl = c.verifyUrl || c.verificationUrl || "";
            c.image = c.imageUrl;
            c.verificationUrl = c.verifyUrl;
          });
        }
        if (draft.leadership) {
          draft.leadership.forEach(function (r) {
            if (!Array.isArray(r.mediaGallery)) {
              r.mediaGallery = [];
              if (Array.isArray(r.gallery)) {
                r.gallery.forEach(function (g, gi) {
                  r.mediaGallery.push({ id: "mg-" + (gi + 1), type: "image", url: g.url || g, caption: g.caption || "", order: gi });
                });
              }
              if (Array.isArray(r.videos)) {
                r.videos.forEach(function (v, vi) {
                  r.mediaGallery.push({ id: "mg-v-" + (vi + 1), type: "video", url: v.url || v, caption: v.caption || "", order: r.mediaGallery.length });
                });
              }
            }
          });
        }
        renderActivePanel();
        showStatus("Backup imported into draft. Review, then Save/Publish.");
      } catch (err) {
        showStatus("Import failed: invalid JSON.", true);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function exportBackup() {
    var data = JSON.stringify(draft, null, 2);
    var url = "data:application/json;charset=utf-8," + encodeURIComponent(data);
    var a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", "portfolio-backup.json");
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    showStatus("Backup downloaded.");
  }

  /* --------------------------- open / close ---------------------------- */

  window.openAdminPanel = function () {
    var mount = document.getElementById("admin-mount");
    if (!mount) return;
    buildShell(mount);

    var modal = document.getElementById("admin-modal");
    modal.classList.add("is-visible");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Decide gate vs dashboard. Cloud mode requires a verified server session;
    // the local admin_session flag alone never grants cloud access.
    if (cloudOn()) {
      window.cms.isAuthenticated().then(function (ok) {
        if (ok) { sessionStorage.setItem("admin_session", "active"); enterDashboard(); }
        else { authed = false; renderLogin(); }
      });
    } else {
      if (sessionStorage.getItem("admin_session") === "active") { enterDashboard(); }
      else { authed = false; renderLogin(); }
    }
  };

  window.closeAdminPanel = function () {
    var modal = document.getElementById("admin-modal");
    if (!modal) return;
    modal.classList.remove("is-visible");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
})();
