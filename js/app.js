/* ==========================================================================
   app.js — Faculty Curriculum Management System (vanilla JavaScript)

   Sections
     1. Utilities (DOM builder, icons, path validation, fetch)
     2. Theme, header, footer
     3. Catalog (academic-index.json + per-subject JSON)
     4. File types, material items, preview dialog, safe Markdown
     5. Subject cards + cascading filters
     6. Page controllers: home, subjects, subject, archive, profile
   Nothing here is specific to one faculty member — personal details come from
   js/config.js and academic content from the /materials folder.
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.FACULTY_CONFIG || {};
  var COLLEGE = CFG.college || {};
  var FAC = CFG.faculty || {};
  var THEME = CFG.theme || {};
  var INDEX_PATH = "materials/academic-index.json";
  var ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
  var MAX_TEXT_PREVIEW = 300000; // characters

  /* ======================================================================
     1. UTILITIES
     ====================================================================== */

  /** Create an element safely. Text is always inserted as text, never as HTML. */
  function h(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val === null || val === undefined || val === false) return;
        if (key === "class") node.className = val;
        else if (key === "text") node.textContent = val;
        else if (key.slice(0, 2) === "on" && typeof val === "function") node.addEventListener(key.slice(2), val);
        else if (val === true) node.setAttribute(key, "");
        else node.setAttribute(key, val);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  function append(parent, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(parent, c); });
    else parent.appendChild(child.nodeType ? child : document.createTextNode(String(child)));
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }
  function debounce(fn, ms) {
    var t;
    return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  }
  function nonEmpty(s) { return typeof s === "string" && s.trim() !== ""; }
  function list(v) { return Array.isArray(v) ? v.filter(function (x) { return x !== "" && x !== null && x !== undefined; }) : []; }

  /* ---- Icons (minimal line icons, drawn as inline SVG) ------------------ */
  var ICONS = {
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6",
    text: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
    code: "M16 18l6-6-6-6 M8 6l-6 6 6 6",
    image: "M3 3h18v18H3z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21",
    archive: "M21 8v13H3V8 M1 3h22v5H1z M10 12h4",
    sheet: "M3 3h18v18H3z M3 9h18 M3 15h18 M9 3v18 M15 3v18",
    slides: "M2 3h20v14H2z M12 17v4 M8 21h8",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35",
    sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 1v2 M12 21v2 M4.22 4.22l1.42 1.42 M18.36 18.36l1.42 1.42 M1 12h2 M21 12h2 M4.22 19.78l1.42-1.42 M18.36 5.64l1.42-1.42",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    menu: "M3 12h18 M3 6h18 M3 18h18",
    x: "M18 6L6 18 M6 6l12 12",
    external: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3",
    book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z",
    mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M22 6l-10 7L2 6",
    phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
    link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
    award: "M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M8.21 13.89L7 23l5-3 5 3-1.21-9.12",
    alert: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z M12 9v4 M12 17h.01",
    inbox: "M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
    chevron: "M6 9l6 6 6-6"
  };

  function icon(name, cls) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", "icon" + (cls ? " " + cls : ""));
    var path = document.createElementNS(NS, "path");
    path.setAttribute("d", ICONS[name] || ICONS.file);
    svg.appendChild(path);
    return svg;
  }

  /* ---- Path & URL validation -------------------------------------------- */

  /** Validate a relative path made of "/"-separated segments.
      Rejects "..", ".", absolute paths, URL schemes, backslashes and control characters. */
  function cleanRelativePath(p, allowTrailingSlash) {
    if (typeof p !== "string" || p === "" || p.length > 400) return null;
    if (/[\u0000-\u001f\\]/.test(p)) return null;
    if (p.charAt(0) === "/" || /^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(p)) return null;
    var segs = p.split("/");
    var trailing = false;
    if (segs[segs.length - 1] === "") { trailing = true; segs.pop(); }
    if (trailing && !allowTrailingSlash) return null;
    if (!segs.length) return null;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s === "" || s === "." || s === "..") return null;
    }
    return p;
  }

  /** A subject folder must live inside "materials/" and end with "/". */
  function cleanSubjectPath(p) {
    var ok = cleanRelativePath(p, true);
    if (!ok || ok.indexOf("materials/") !== 0 || ok.charAt(ok.length - 1) !== "/") return null;
    return ok;
  }

  /** Encode each path segment so spaces and special characters work in URLs. */
  function encodePath(p) { return p.split("/").map(encodeURIComponent).join("/"); }

  function httpUrl(u) {
    if (!nonEmpty(u)) return null;
    try {
      var url = new URL(u.trim(), window.location.href);
      return (url.protocol === "https:" || url.protocol === "http:") ? url.href : null;
    } catch (e) { return null; }
  }

  function hexColor(c, fallback) { return /^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : fallback; }

  /* ---- Fetch ------------------------------------------------------------- */
  function fetchJSON(path) {
    return fetch(encodePath(path), { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("Could not load \"" + path + "\" (HTTP " + res.status + "). Check that the file exists and the path is correct.");
      return res.text();
    }).then(function (txt) {
      try { return JSON.parse(txt); }
      catch (e) { throw new Error("\"" + path + "\" is not valid JSON (" + e.message + "). Check for a missing comma or quote."); }
    });
  }

  /* ---- Generic UI states ------------------------------------------------- */
  function stateBox(kind, title, message, extra) {
    var iconName = kind === "error" ? "alert" : kind === "empty" ? "inbox" : null;
    return h("div", { class: "state state-" + kind, role: kind === "error" ? "alert" : "status" },
      iconName ? icon(iconName, "state-icon") : h("span", { class: "spinner", "aria-hidden": "true" }),
      h("p", { class: "state-title", text: title }),
      message ? h("p", { class: "state-msg", text: message }) : null,
      extra || null);
  }
  function showLoading(node, msg) { clear(node).appendChild(stateBox("loading", msg || "Loading…")); }
  function showError(node, title, msg) { clear(node).appendChild(stateBox("error", title, msg)); }

  /* ---- Sorting helpers --------------------------------------------------- */
  function yearStart(y) { var n = parseInt(String(y).slice(0, 4), 10); return isNaN(n) ? null : n; }
  function natural(a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" }); }
  function sortSubjects(a, b) {
    return (yearStart(b.academicYear) || 0) - (yearStart(a.academicYear) || 0) ||
      natural(a.branch, b.branch) || natural(a.semester, b.semester) || natural(a.subjectName, b.subjectName);
  }
  function unique(arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); }

  /* ======================================================================
     2. THEME, HEADER, FOOTER
     ====================================================================== */

  function storageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }

  function applyColors() {
    var root = document.documentElement;
    root.style.setProperty("--primary", hexColor(THEME.primary, "#142B4A"));
    root.style.setProperty("--accent", hexColor(THEME.accent, "#16A6A1"));
  }

  function currentMode() {
    var saved = storageGet("fcms-theme");
    if (saved === "light" || saved === "dark") return saved;
    if (THEME.defaultMode === "dark" || THEME.defaultMode === "light") return THEME.defaultMode;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function setMode(mode) { document.documentElement.setAttribute("data-theme", mode); }

  function logoImage(cls) {
    if (!nonEmpty(COLLEGE.logo) || !cleanRelativePath(COLLEGE.logo)) return null;
    var img = h("img", { class: cls, src: encodePath(COLLEGE.logo), alt: (COLLEGE.shortName || COLLEGE.name || "College") + " logo", width: 44, height: 44 });
    img.addEventListener("error", function () { img.remove(); });
    return img;
  }

  function initials(name) {
    return String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
  }

  function photoElement(cls) {
    var wrap = h("div", { class: "photo " + (cls || "") });
    var fallback = function () { clear(wrap).appendChild(h("span", { class: "photo-fallback", "aria-hidden": "true", text: initials(FAC.name) })); };
    if (nonEmpty(FAC.photo) && cleanRelativePath(FAC.photo)) {
      var img = h("img", { src: encodePath(FAC.photo), alt: "Portrait of " + (FAC.name || "the faculty member") });
      img.addEventListener("error", fallback);
      wrap.appendChild(img);
    } else fallback();
    return wrap;
  }

  var NAV = [
    { id: "home", href: "index.html", label: "Home" },
    { id: "subjects", href: "subjects.html", label: "Subjects" },
    { id: "archive", href: "archive.html", label: "Academic Archive" },
    { id: "profile", href: "profile.html", label: "Faculty Profile" },
    { id: "contact", href: "profile.html#contact", label: "Contact" }
  ];

  function activeNavId() {
    var page = document.body.getAttribute("data-page");
    return page === "subject" ? "subjects" : page;
  }

  function renderHeader() {
    var host = $("#site-header");
    if (!host) return;
    var active = activeNavId();
    var navList = h("ul", { class: "nav-list" });
    NAV.forEach(function (item) {
      navList.appendChild(h("li", null, h("a", { href: item.href, class: "nav-link", "aria-current": item.id === active ? "page" : null, text: item.label })));
    });

    var toggle = h("button", { class: "icon-btn nav-toggle", type: "button", "aria-label": "Toggle navigation menu", "aria-expanded": "false", "aria-controls": "site-nav" }, icon("menu"));
    var nav = h("nav", { id: "site-nav", class: "site-nav", "aria-label": "Main navigation" }, navList);
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      clear(toggle).appendChild(icon(open ? "x" : "menu"));
    });

    var themeBtn = h("button", { class: "icon-btn theme-toggle", type: "button" });
    function paintThemeBtn() {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      themeBtn.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
      clear(themeBtn).appendChild(icon(dark ? "sun" : "moon"));
    }
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setMode(next); storageSet("fcms-theme", next); paintThemeBtn();
    });
    paintThemeBtn();

    var brand = h("a", { class: "brand", href: "index.html" },
      logoImage("brand-logo"),
      h("span", { class: "brand-text" },
        h("span", { class: "brand-college", text: COLLEGE.shortName || COLLEGE.name || "" }),
        h("span", { class: "brand-name", text: FAC.name || "Faculty Portal" })));

    clear(host).appendChild(h("div", { class: "container header-inner" }, brand, nav, h("div", { class: "header-tools" }, themeBtn, toggle)));
  }

  function renderBanner() {
    var host = $("#demo-banner");
    if (!host) return;
    if (CFG.demoMode) {
      host.appendChild(h("div", { class: "demo-banner", role: "note" },
        h("div", { class: "container", text: "Demonstration content: faculty details and sample materials are placeholders. Replace them with verified information before publishing." })));
    }
  }

  function renderFooter() {
    var host = $("#site-footer");
    if (!host) return;
    var email = FAC.contact && FAC.contact.email;
    var site = httpUrl(COLLEGE.website);
    host.appendChild(h("div", { class: "container footer-inner" },
      h("div", { class: "footer-col" },
        h("p", { class: "footer-title", text: FAC.name || "" }),
        h("p", { text: [FAC.designation, FAC.department].filter(nonEmpty).join(", ") }),
        nonEmpty(email) ? h("p", null, h("a", { href: "mailto:" + email, text: email })) : null),
      h("div", { class: "footer-col" },
        h("p", { class: "footer-title", text: COLLEGE.name || "" }),
        site ? h("p", null, h("a", { href: site, target: "_blank", rel: "noopener noreferrer" }, "Official college website ", icon("external", "inline-icon"))) : null),
      h("div", { class: "footer-col footer-note" },
        h("p", { text: CFG.footerNote || "" }),
        h("p", { class: "muted", text: "© " + new Date().getFullYear() + " " + (FAC.name || "") }))));
  }

  /* ======================================================================
     3. CATALOG
     ====================================================================== */

  var catalogPromise = null;
  var materialsCache = {};

  /** Load and validate materials/academic-index.json (cached). */
  function loadCatalog() {
    if (catalogPromise) return catalogPromise;
    catalogPromise = fetchJSON(INDEX_PATH).then(function (doc) {
      if (!doc || !Array.isArray(doc.subjects)) throw new Error("\"" + INDEX_PATH + "\" must contain a \"subjects\" list.");
      var seen = {};
      var subjects = [];
      doc.subjects.forEach(function (s, i) {
        var path = s && cleanSubjectPath(s.path);
        if (!s || typeof s !== "object" || !ID_RE.test(String(s.id || "")) || !path ||
            !nonEmpty(s.academicYear) || !nonEmpty(s.branch) || !nonEmpty(s.semester) || !nonEmpty(s.subjectName)) {
          console.warn("academic-index.json: entry " + (i + 1) + " is missing a field or has an unsafe path and was skipped.", s);
          return;
        }
        if (seen[s.id]) { console.warn("academic-index.json: duplicate id \"" + s.id + "\" skipped."); return; }
        seen[s.id] = true;
        subjects.push({
          id: s.id, academicYear: s.academicYear.trim(), branch: s.branch.trim(), semester: s.semester.trim(),
          subjectName: s.subjectName.trim(), subjectCode: nonEmpty(s.subjectCode) ? s.subjectCode.trim() : "", path: path
        });
      });
      subjects.sort(sortSubjects);
      var byId = {};
      subjects.forEach(function (s) { byId[s.id] = s; });
      return { subjects: subjects, byId: byId };
    });
    return catalogPromise;
  }

  /** Load and normalise a subject's materials.json (cached). Resolves to an array or throws. */
  function loadMaterials(entry) {
    if (materialsCache[entry.id]) return materialsCache[entry.id];
    materialsCache[entry.id] = fetchJSON(entry.path + "materials.json").then(function (doc) {
      if (!doc || !Array.isArray(doc.materials)) throw new Error("\"" + entry.path + "materials.json\" must contain a \"materials\" list.");
      return doc.materials.filter(function (m, i) {
        var ok = m && typeof m === "object" && nonEmpty(m.title) && nonEmpty(m.file);
        if (!ok) console.warn(entry.path + "materials.json: entry " + (i + 1) + " needs a \"title\" and a \"file\" and was skipped.");
        return ok;
      });
    });
    return materialsCache[entry.id];
  }

  function isArchived(year) {
    var cur = yearStart(CFG.currentAcademicYear), y = yearStart(year);
    return cur !== null && y !== null && y < cur;
  }

  function subjectUrl(entry) { return "subject.html?id=" + encodeURIComponent(entry.id); }

  /* ======================================================================
     4. FILE TYPES, MATERIAL ITEMS, PREVIEW DIALOG, SAFE MARKDOWN
     ====================================================================== */

  var TYPES = {
    pdf: { kind: "text", preview: "pdf" },
    doc: { kind: "text" }, docx: { kind: "text" },
    ppt: { kind: "slides" }, pptx: { kind: "slides" },
    txt: { kind: "text", preview: "text" },
    md: { kind: "text", preview: "markdown" }, markdown: { kind: "text", preview: "markdown" },
    jpg: { kind: "image", preview: "image" }, jpeg: { kind: "image", preview: "image" },
    png: { kind: "image", preview: "image" }, webp: { kind: "image", preview: "image" },
    py: { kind: "code", preview: "text" }, c: { kind: "code", preview: "text" }, h: { kind: "code", preview: "text" },
    cpp: { kind: "code", preview: "text" }, java: { kind: "code", preview: "text" }, js: { kind: "code", preview: "text" },
    sql: { kind: "code", preview: "text" },
    csv: { kind: "sheet", preview: "text" }, xls: { kind: "sheet" }, xlsx: { kind: "sheet" },
    zip: { kind: "archive" }
  };

  var CATEGORY_LABELS = {
    syllabus: "Syllabus", modules: "Module materials", presentations: "Presentations", assignments: "Assignments",
    "lab-materials": "Lab materials", "sample-programs": "Sample programs", "question-papers": "Question papers",
    references: "References", "additional-resources": "Additional resources"
  };
  var CATEGORY_ORDER = ["syllabus", "presentations", "assignments", "lab-materials", "sample-programs", "question-papers", "references", "additional-resources"];

  function categoryLabel(c) {
    if (!nonEmpty(c)) return "Resource";
    if (CATEGORY_LABELS[c]) return CATEGORY_LABELS[c];
    var s = c.replace(/[-_]+/g, " ").trim();
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function extOf(file) {
    var name = file.split("/").pop();
    var i = name.lastIndexOf(".");
    return i > 0 ? name.slice(i + 1).toLowerCase() : "";
  }

  /** Build a display-ready description of a material (or null path => unsafe). */
  function describeMaterial(m, base) {
    var rel = cleanRelativePath(m.file, false);
    var ext = rel ? extOf(rel) : "";
    var info = TYPES[ext] || { kind: "file" };
    return {
      title: m.title.trim(),
      description: nonEmpty(m.description) ? m.description.trim() : "",
      type: nonEmpty(m.type) ? m.type.trim() : "",
      category: nonEmpty(m.category) ? m.category.trim() : "",
      module: nonEmpty(m.module) ? m.module.trim() : "",
      rel: rel,
      ext: ext,
      info: info,
      filename: rel ? rel.split("/").pop() : m.file,
      url: rel ? encodePath(base + rel) : null
    };
  }

  function materialItem(d) {
    var actions = h("div", { class: "material-actions" });
    if (d.url) {
      if (d.info.preview) {
        actions.appendChild(h("button", { type: "button", class: "btn btn-small", onclick: function () { openPreview(d); }, "aria-label": "Preview " + d.title }, icon("eye"), "Preview"));
      }
      actions.appendChild(h("a", { class: "btn btn-small btn-primary", href: d.url, download: d.filename, "aria-label": "Download " + d.title }, icon("download"), "Download"));
    }
    return h("li", { class: "material" },
      h("span", { class: "file-icon kind-" + d.info.kind, "aria-hidden": "true" }, icon(d.info.kind === "text" ? "text" : d.info.kind === "file" ? "file" : d.info.kind)),
      h("div", { class: "material-main" },
        h("p", { class: "material-title", text: d.title }),
        h("p", { class: "material-meta" },
          d.ext ? h("span", { class: "badge badge-ext", text: d.ext.toUpperCase() }) : null,
          h("span", { class: "badge", text: categoryLabel(d.category) }),
          d.type ? h("span", { class: "material-type", text: d.type }) : null),
        d.description ? h("p", { class: "material-desc", text: d.description }) : null,
        d.url ? null : h("p", { class: "material-error", role: "alert", text: "This entry has an invalid file path and cannot be opened." })),
      actions);
  }

  /* ---- Preview dialog ---------------------------------------------------- */
  var dialogParts = null;

  function ensureDialog() {
    if (dialogParts) return dialogParts;
    var title = h("h2", { class: "dialog-title", id: "preview-title" });
    var toggle = h("button", { type: "button", class: "btn btn-small", hidden: true });
    var openLink = h("a", { class: "btn btn-small", target: "_blank", rel: "noopener noreferrer" }, icon("external"), "Open in new tab");
    var dl = h("a", { class: "btn btn-small btn-primary" }, icon("download"), "Download");
    var closeBtn = h("button", { type: "button", class: "icon-btn", "aria-label": "Close preview" }, icon("x"));
    var body = h("div", { class: "dialog-body" });
    var dialog = h("dialog", { class: "preview-dialog", "aria-labelledby": "preview-title" },
      h("div", { class: "dialog-head" }, title, h("div", { class: "dialog-actions" }, toggle, openLink, dl, closeBtn)), body);
    closeBtn.addEventListener("click", function () { closeDialog(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) closeDialog(); }); // click on backdrop
    dialog.addEventListener("close", function () { clear(body); });
    document.body.appendChild(dialog);
    dialogParts = { dialog: dialog, title: title, toggle: toggle, openLink: openLink, dl: dl, body: body };
    return dialogParts;
  }

  function closeDialog() {
    var d = ensureDialog().dialog;
    if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
    clear(dialogParts.body);
  }

  function openPreview(d) {
    var p = ensureDialog();
    p.title.textContent = d.title;
    p.openLink.href = d.url;
    p.dl.href = d.url;
    p.dl.setAttribute("download", d.filename);
    p.toggle.hidden = true;
    clear(p.body);
    if (typeof p.dialog.showModal === "function") { if (!p.dialog.open) p.dialog.showModal(); }
    else p.dialog.setAttribute("open", "");

    var mode = d.info.preview;
    if (mode === "pdf") {
      p.body.appendChild(h("iframe", { class: "preview-frame", src: d.url, title: "PDF preview: " + d.title }));
    } else if (mode === "image") {
      p.body.appendChild(h("img", { class: "preview-image", src: d.url, alt: d.title }));
    } else if (mode === "text" || mode === "markdown") {
      p.body.appendChild(stateBox("loading", "Loading preview…"));
      fetch(d.url).then(function (res) {
        if (!res.ok) throw new Error("The file could not be loaded (HTTP " + res.status + "). It may have been moved or deleted.");
        return res.text();
      }).then(function (text) {
        var truncated = text.length > MAX_TEXT_PREVIEW;
        if (truncated) text = text.slice(0, MAX_TEXT_PREVIEW);
        var note = truncated ? h("p", { class: "muted", text: "Preview truncated. Download the file to read all of it." }) : null;
        var source = h("pre", { class: "code-block" }, h("code", { text: text })); // textContent only: never executed
        if (mode === "markdown") {
          var rendered = renderMarkdown(text);
          var showing = "rendered";
          var paint = function () {
            clear(p.body).appendChild(showing === "rendered" ? rendered : source);
            if (note) p.body.appendChild(note);
            p.toggle.textContent = showing === "rendered" ? "View source" : "View formatted";
          };
          p.toggle.hidden = false;
          p.toggle.onclick = function () { showing = showing === "rendered" ? "source" : "rendered"; paint(); };
          paint();
        } else {
          clear(p.body).appendChild(source);
          if (note) p.body.appendChild(note);
        }
      }).catch(function (err) { showError(p.body, "Preview unavailable", err.message); });
    }
  }

  /* ---- Safe Markdown renderer (builds DOM nodes; never uses innerHTML) ---- */
  function renderInline(text, parent) {
    var re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))/g;
    var last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var t = m[0];
      if (m[1]) parent.appendChild(h("code", { text: t.slice(1, -1) }));
      else if (m[2]) parent.appendChild(h("strong", { text: t.slice(2, -2) }));
      else if (m[3]) parent.appendChild(h("em", { text: t.slice(1, -1) }));
      else {
        var mm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t);
        var u = httpUrl(mm[2]);
        parent.appendChild(u ? h("a", { href: u, target: "_blank", rel: "noopener noreferrer", text: mm[1] }) : document.createTextNode(mm[1]));
      }
      last = m.index + t.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function renderMarkdown(src) {
    var root = h("div", { class: "md" });
    var lines = src.replace(/\r\n?/g, "\n").split("\n");
    var i = 0, para = [];
    function flush() {
      if (!para.length) return;
      var p = h("p"); renderInline(para.join(" "), p); root.appendChild(p); para = [];
    }
    while (i < lines.length) {
      var line = lines[i], m;
      if (/^```/.test(line)) {                                   // fenced code block
        flush();
        var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        root.appendChild(h("pre", { class: "code-block" }, h("code", { text: code.join("\n") })));
        continue;
      }
      if (/^\s*([-*_])\1{2,}\s*$/.test(line)) { flush(); root.appendChild(h("hr")); i++; continue; }
      if ((m = /^(#{1,4})\s+(.*)$/.exec(line))) {                // headings
        flush();
        var hd = h("h" + (m[1].length + 2)); renderInline(m[2], hd); root.appendChild(hd); i++; continue;
      }
      if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) { // lists
        flush();
        var ordered = /^\s*\d+[.)]\s+/.test(line);
        var listEl = h(ordered ? "ol" : "ul");
        while (i < lines.length && (ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/).test(lines[i])) {
          var li = h("li"); renderInline(lines[i].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ""), li); listEl.appendChild(li); i++;
        }
        root.appendChild(listEl);
        continue;
      }
      if (/^>\s?/.test(line)) {                                  // block quote
        flush();
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, "")); i++; }
        var bq = h("blockquote"); var bp = h("p"); renderInline(q.join(" "), bp); bq.appendChild(bp); root.appendChild(bq);
        continue;
      }
      if (line.trim() === "") { flush(); i++; continue; }
      para.push(line.trim()); i++;
    }
    flush();
    return root;
  }

  /* ======================================================================
     5. SUBJECT CARDS AND CASCADING FILTERS
     ====================================================================== */

  /** Render one subject card. Resource count is filled in as it loads. */
  function subjectCard(entry) {
    var count = h("span", { class: "stat-value", text: "…" });
    var modules = h("span", { class: "stat-value", text: "…" });
    loadMaterials(entry).then(function (mats) { count.textContent = String(mats.length); },
      function () { count.textContent = "n/a"; });
    fetchJSON(entry.path + "subject.json").then(function (s) { modules.textContent = String(Array.isArray(s.modules) ? s.modules.length : 0); },
      function () { modules.textContent = "n/a"; });

    return h("article", { class: "card subject-card" },
      h("div", { class: "card-top" },
        h("span", { class: "card-icon", "aria-hidden": "true" }, icon("book")),
        entry.subjectCode ? h("span", { class: "code-tag", text: entry.subjectCode }) : null),
      h("h3", { class: "card-title", text: entry.subjectName }),
      h("p", { class: "chips" },
        h("span", { class: "chip", text: entry.academicYear }),
        h("span", { class: "chip", text: entry.branch }),
        h("span", { class: "chip", text: entry.semester })),
      h("dl", { class: "stats" },
        h("div", null, h("dt", { text: "Modules" }), h("dd", null, modules)),
        h("div", null, h("dt", { text: "Resources" }), h("dd", null, count))),
      h("a", { class: "btn btn-primary card-btn", href: subjectUrl(entry), "aria-label": "View subject " + entry.subjectName }, "View Subject"));
  }

  function fillSelect(select, options, allLabel, selected) {
    clear(select);
    select.appendChild(h("option", { value: "", text: allLabel }));
    options.forEach(function (o) { select.appendChild(h("option", { value: o, text: o })); });
    select.value = options.indexOf(selected) >= 0 ? selected : "";
  }

  /**
   * Wire up Year → Branch → Semester cascading filters plus search.
   * pool: subjects that may be shown; els: {year, branch, semester, search, reset, results, count}
   */
  function setupCatalogFilters(pool, els, labels) {
    var params = new URLSearchParams(location.search);
    var state = { year: params.get("year") || "", branch: params.get("branch") || "", semester: params.get("semester") || "", q: params.get("q") || "" };

    function optionsFor(field, subset) { return unique(subset.map(function (s) { return s[field]; })); }

    function refreshOptions() {
      var years = optionsFor("academicYear", pool).sort(function (a, b) { return (yearStart(b) || 0) - (yearStart(a) || 0); });
      if (years.indexOf(state.year) < 0) state.year = "";
      fillSelect(els.year, years, labels.allYears, state.year);

      var byYear = pool.filter(function (s) { return !state.year || s.academicYear === state.year; });
      var branches = optionsFor("branch", byYear).sort(natural);
      if (branches.indexOf(state.branch) < 0) state.branch = "";
      fillSelect(els.branch, branches, "All branches", state.branch);

      var byBranch = byYear.filter(function (s) { return !state.branch || s.branch === state.branch; });
      var sems = optionsFor("semester", byBranch).sort(natural);
      if (sems.indexOf(state.semester) < 0) state.semester = "";
      fillSelect(els.semester, sems, "All semesters", state.semester);
    }

    function matches(s) {
      if (state.year && s.academicYear !== state.year) return false;
      if (state.branch && s.branch !== state.branch) return false;
      if (state.semester && s.semester !== state.semester) return false;
      var q = state.q.trim().toLowerCase();
      return !q || (s.subjectName + " " + s.subjectCode).toLowerCase().indexOf(q) >= 0;
    }

    function syncUrl() {
      var p = new URLSearchParams();
      ["year", "branch", "semester", "q"].forEach(function (k) { if (state[k]) p.set(k, state[k]); });
      var qs = p.toString();
      try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) { /* ignore */ }
    }

    function render() {
      var shown = pool.filter(matches);
      els.count.textContent = shown.length === pool.length
        ? "Showing all " + pool.length + (pool.length === 1 ? " subject" : " subjects")
        : "Showing " + shown.length + " of " + pool.length + " subjects";
      clear(els.results);
      if (!pool.length) {
        els.results.appendChild(stateBox("empty", labels.emptyTitle, labels.emptyMsg));
      } else if (!shown.length) {
        els.results.appendChild(stateBox("empty", "No subjects match your filters", "Try another year, branch or semester, or clear the search.",
          h("button", { type: "button", class: "btn", onclick: reset }, "Reset filters")));
      } else {
        var grid = h("div", { class: "grid" });
        shown.forEach(function (s) { grid.appendChild(subjectCard(s)); });
        els.results.appendChild(grid);
      }
    }

    function reset() {
      state = { year: "", branch: "", semester: "", q: "" };
      els.search.value = "";
      refreshOptions(); syncUrl(); render();
    }

    els.year.addEventListener("change", function () { state.year = els.year.value; refreshOptions(); syncUrl(); render(); });
    els.branch.addEventListener("change", function () { state.branch = els.branch.value; refreshOptions(); syncUrl(); render(); });
    els.semester.addEventListener("change", function () { state.semester = els.semester.value; syncUrl(); render(); });
    els.search.addEventListener("input", debounce(function () { state.q = els.search.value; syncUrl(); render(); }, 150));
    els.reset.addEventListener("click", reset);

    els.search.value = state.q;
    refreshOptions();
    render();
  }

  /* ======================================================================
     6. PAGE CONTROLLERS
     ====================================================================== */

  /* ---- Home -------------------------------------------------------------- */
  function initHome() {
    var site = httpUrl(COLLEGE.website);
    var intro = nonEmpty(FAC.shortIntro) ? FAC.shortIntro : String(FAC.bio || "").split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");

    var hero = $("#hero");
    clear(hero).appendChild(h("div", { class: "container hero-inner" },
      h("div", { class: "hero-text" },
        h("p", { class: "eyebrow" }, logoImage("eyebrow-logo"), h("span", { text: COLLEGE.name || "" })),
        h("h1", { text: FAC.name || "" }),
        h("p", { class: "hero-role", text: [FAC.designation, FAC.department].filter(nonEmpty).join(" · ") }),
        nonEmpty(CFG.welcomeMessage) ? h("p", { class: "hero-welcome", text: CFG.welcomeMessage }) : null,
        nonEmpty(intro) ? h("p", { class: "hero-intro", text: intro }) : null,
        h("p", null, h("span", { class: "year-pill" }, "Current academic year: ", h("strong", { text: CFG.currentAcademicYear || "" }))),
        h("div", { class: "hero-actions" },
          h("a", { class: "btn btn-accent", href: "subjects.html" }, "Browse subjects"),
          h("a", { class: "btn btn-ghost", href: "archive.html" }, "Academic archive"),
          h("a", { class: "btn btn-ghost", href: "profile.html" }, "Faculty profile"),
          site ? h("a", { class: "btn btn-ghost", href: site, target: "_blank", rel: "noopener noreferrer" }, (COLLEGE.shortName || "College") + " website", icon("external", "inline-icon")) : null)),
      photoElement("hero-photo")));

    var expertise = list(FAC.expertise);
    var expSec = $("#expertise-section");
    if (expertise.length) {
      var tags = h("ul", { class: "tags" });
      expertise.forEach(function (t) { tags.appendChild(h("li", { class: "tag", text: t })); });
      $("#expertise").appendChild(tags);
    } else expSec.hidden = true;

    var current = $("#current-subjects");
    var quick = $("#quick-access");
    showLoading(current, "Loading subjects…");
    showLoading(quick, "Loading materials…");

    loadCatalog().then(function (cat) {
      var now = cat.subjects.filter(function (s) { return s.academicYear === CFG.currentAcademicYear; });
      clear(current);
      if (!now.length) {
        current.appendChild(stateBox("empty", "No subjects registered for " + (CFG.currentAcademicYear || "this year") + " yet",
          "Add subjects to materials/academic-index.json to see them here."));
        clear(quick).appendChild(stateBox("empty", "No materials yet", "Materials appear here once subjects are registered."));
        return;
      }
      var grid = h("div", { class: "grid" });
      now.forEach(function (s) { grid.appendChild(subjectCard(s)); });
      current.appendChild(grid);

      // Quick access: the first couple of materials from each current subject, interleaved.
      return Promise.all(now.map(function (s) {
        return loadMaterials(s).then(function (m) { return { s: s, m: m }; }, function () { return { s: s, m: [] }; });
      })).then(function (all) {
        var picks = [];
        for (var round = 0; round < 2; round++) {
          all.forEach(function (x) { if (x.m[round]) picks.push({ s: x.s, m: x.m[round] }); });
        }
        clear(quick);
        if (!picks.length) { quick.appendChild(stateBox("empty", "No materials yet", "Add entries to a subject's materials.json to list them here.")); return; }
        var ul = h("ul", { class: "material-list" });
        picks.slice(0, 6).forEach(function (p) {
          var d = describeMaterial(p.m, p.s.path);
          var li = materialItem(d);
          li.querySelector(".material-meta").appendChild(h("a", { class: "material-subject", href: subjectUrl(p.s), text: p.s.subjectName }));
          ul.appendChild(li);
        });
        quick.appendChild(ul);
      });
    }).catch(function (err) {
      showError(current, "Could not load subjects", err.message);
      clear(quick);
    });
  }

  /* ---- Subjects ---------------------------------------------------------- */
  function pageFilterEls() {
    return { year: $("#f-year"), branch: $("#f-branch"), semester: $("#f-semester"), search: $("#f-search"), reset: $("#f-reset"), results: $("#results"), count: $("#result-count") };
  }

  function initSubjects() {
    var els = pageFilterEls();
    showLoading(els.results, "Loading subjects…");
    loadCatalog().then(function (cat) {
      setupCatalogFilters(cat.subjects, els, {
        allYears: "All academic years",
        emptyTitle: "No subjects have been added yet",
        emptyMsg: "Register subjects in materials/academic-index.json to list them here."
      });
    }).catch(function (err) { showError(els.results, "Could not load subjects", err.message); });
  }

  /* ---- Archive ----------------------------------------------------------- */
  function initArchive() {
    var els = pageFilterEls();
    var cur = $("#current-year-note");
    if (cur) cur.textContent = CFG.currentAcademicYear || "";
    showLoading(els.results, "Loading archive…");
    loadCatalog().then(function (cat) {
      var archived = cat.subjects.filter(function (s) { return isArchived(s.academicYear); });
      setupCatalogFilters(archived, els, {
        allYears: "All archived years",
        emptyTitle: "No archived subjects yet",
        emptyMsg: "Subjects from academic years before " + (CFG.currentAcademicYear || "the current year") +
          " will appear here automatically once they are added to materials/academic-index.json."
      });
    }).catch(function (err) { showError(els.results, "Could not load the archive", err.message); });
  }

  /* ---- Subject details --------------------------------------------------- */
  function initSubject() {
    var root = $("#subject-root");
    showLoading(root, "Loading subject…");
    var id = new URLSearchParams(location.search).get("id");

    function notFound(msg) {
      clear(root).appendChild(stateBox("error", "Subject not found", msg,
        h("a", { class: "btn btn-primary", href: "subjects.html" }, "Back to all subjects")));
    }
    if (!id || !ID_RE.test(id)) { notFound("The link is missing a valid subject id."); return; }

    loadCatalog().then(function (cat) {
      var entry = cat.byId[id];
      if (!entry) { notFound("No subject with the id \"" + id + "\" is registered in academic-index.json."); return; }
      return Promise.all([
        fetchJSON(entry.path + "subject.json"),
        loadMaterials(entry).then(function (m) { return { list: m }; }, function (e) { return { error: e }; })
      ]).then(function (res) { renderSubject(root, entry, res[0], res[1]); });
    }).catch(function (err) { showError(root, "Could not load this subject", err.message); });
  }

  function renderSubject(root, entry, meta, matsResult) {
    meta = meta || {};
    var name = nonEmpty(meta.subjectName) ? meta.subjectName : entry.subjectName;
    var code = nonEmpty(meta.subjectCode) ? meta.subjectCode : entry.subjectCode;
    var year = nonEmpty(meta.academicYear) ? meta.academicYear : entry.academicYear;
    var branch = nonEmpty(meta.branch) ? meta.branch : entry.branch;
    var sem = nonEmpty(meta.semester) ? meta.semester : entry.semester;
    document.title = name + (code ? " (" + code + ")" : "") + " | " + (CFG.siteTitle || "Faculty Portal");

    // Breadcrumb: Academic Year → Branch → Semester → Subject
    var listPage = isArchived(year) ? "archive.html" : "subjects.html";
    var q = function (o) { return listPage + "?" + Object.keys(o).map(function (k) { return k + "=" + encodeURIComponent(o[k]); }).join("&"); };
    var crumbs = h("nav", { class: "breadcrumb", "aria-label": "Breadcrumb" }, h("ol", null,
      h("li", null, h("a", { href: q({ year: year }), text: year })),
      h("li", null, h("a", { href: q({ year: year, branch: branch }), text: branch })),
      h("li", null, h("a", { href: q({ year: year, branch: branch, semester: sem }), text: sem })),
      h("li", { "aria-current": "page", text: name })));

    // Modules from subject.json; fall back to modules discovered in materials.json.
    var materials = matsResult.list || [];
    var modules = [];
    list(meta.modules).forEach(function (mod, i) {
      if (mod && typeof mod === "object" && ID_RE.test(String(mod.id || ""))) {
        modules.push({ id: mod.id, name: nonEmpty(mod.name) ? mod.name : "Module " + (i + 1) });
      }
    });
    var moduleIds = modules.map(function (m) { return m.id; });
    materials.forEach(function (m) {
      if (nonEmpty(m.module) && moduleIds.indexOf(m.module.trim()) < 0) {
        moduleIds.push(m.module.trim());
        modules.push({ id: m.module.trim(), name: "Module " + (modules.length + 1) });
      }
    });

    var items = materials.map(function (m) { return describeMaterial(m, entry.path); });

    // Build sections: syllabus, modules, then every other category.
    function buildSections() {
      var sections = [];
      var used = {};
      function take(pred) { var out = []; items.forEach(function (d, i) { if (!used[i] && pred(d)) { used[i] = true; out.push(d); } }); return out; }

      var syll = take(function (d) { return d.category === "syllabus"; });
      sections.push({ key: "syllabus", group: "Course outline", title: "Syllabus", items: syll, always: false });

      modules.forEach(function (mod, idx) {
        sections.push({ key: "module-" + mod.id, group: "Modules", title: "Module " + (idx + 1) + " · " + mod.name,
          items: take(function (d) { return d.module === mod.id; }), always: true });
      });
      var strayModule = take(function (d) { return d.category === "modules"; });
      sections.push({ key: "module-other", group: "Modules", title: "Other module materials", items: strayModule, always: false });

      var cats = unique(items.filter(function (d, i) { return !used[i]; }).map(function (d) { return d.category || "other"; }));
      cats.sort(function (a, b) {
        var ia = CATEGORY_ORDER.indexOf(a), ib = CATEGORY_ORDER.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || natural(a, b);
      });
      cats.forEach(function (c) {
        sections.push({ key: "cat-" + c, group: "Resources", title: categoryLabel(c === "other" ? "" : c) === "Resource" ? "Other resources" : categoryLabel(c),
          items: take(function (d) { return (d.category || "other") === c; }), always: false });
      });
      return sections;
    }
    var sections = buildSections();

    var info = h("dl", { class: "meta-grid" },
      metaRow("Academic year", year), metaRow("Branch", branch), metaRow("Semester", sem), metaRow("Curriculum scheme", meta.scheme));

    var search = h("input", { type: "search", id: "material-search", class: "input", placeholder: "Search materials in this subject…", autocomplete: "off" });
    var expandBtn = h("button", { type: "button", class: "btn btn-small" }, "Expand all");
    var collapseBtn = h("button", { type: "button", class: "btn btn-small" }, "Collapse all");
    var status = h("p", { class: "sr-only", "aria-live": "polite" });
    var out = h("div", { class: "sections" });

    var openState = {};
    var firstWithItems = sections.filter(function (s) { return s.items.length; });
    if (sections[0].items.length) openState[sections[0].key] = true;
    var firstModule = sections.filter(function (s) { return s.group === "Modules" && s.items.length; })[0];
    if (firstModule) openState[firstModule.key] = true;
    if (!Object.keys(openState).length && firstWithItems[0]) openState[firstWithItems[0].key] = true;
    var lastQuery = "";

    function haystack(d) { return [d.title, d.description, d.type, categoryLabel(d.category), d.filename, d.ext].join(" ").toLowerCase(); }

    function paint() {
      var query = search.value.trim().toLowerCase();
      if (!lastQuery) { // remember what the visitor opened/closed before a search starts
        out.querySelectorAll("details[data-key]").forEach(function (el) { openState[el.getAttribute("data-key")] = el.open; });
      }
      lastQuery = query;
      clear(out);

      if (matsResult.error) { out.appendChild(stateBox("error", "Materials could not be loaded", matsResult.error.message)); return; }

      var total = 0, lastGroup = "";
      sections.forEach(function (sec) {
        var shown = query ? sec.items.filter(function (d) { return haystack(d).indexOf(query) >= 0; }) : sec.items;
        if (query && !shown.length) return;
        if (!query && !shown.length && !sec.always) return;
        total += shown.length;
        if (sec.group !== lastGroup) { out.appendChild(h("h2", { class: "group-title", text: sec.group })); lastGroup = sec.group; }
        var body = shown.length
          ? h("ul", { class: "material-list" }, shown.map(materialItem))
          : h("p", { class: "muted empty-note", text: "No materials have been added to this module yet." });
        var det = h("details", { class: "section", "data-key": sec.key },
          h("summary", null, h("span", { class: "summary-title", text: sec.title }), h("span", { class: "count", text: shown.length + (shown.length === 1 ? " item" : " items") }), icon("chevron", "summary-chevron")),
          h("div", { class: "section-body" }, body));
        if (query || openState[sec.key]) det.open = true;
        out.appendChild(det);
      });

      if (!total && !query && !sections.some(function (s) { return s.always; })) {
        out.appendChild(stateBox("empty", "No learning materials yet", "Materials will appear here once they are added to this subject's materials.json."));
      } else if (!total && query) {
        out.appendChild(stateBox("empty", "No materials match \"" + search.value.trim() + "\"", "Try a different word, or clear the search box."));
      }
      status.textContent = query ? total + (total === 1 ? " material found" : " materials found") : "";
    }

    search.addEventListener("input", debounce(paint, 150));
    expandBtn.addEventListener("click", function () { out.querySelectorAll("details").forEach(function (d) { d.open = true; }); });
    collapseBtn.addEventListener("click", function () { out.querySelectorAll("details").forEach(function (d) { d.open = false; }); });

    clear(root).appendChild(h("div", null,
      crumbs,
      h("header", { class: "subject-head" },
        h("p", { class: "eyebrow-text", text: "Subject" }),
        h("h1", { text: name }),
        code ? h("p", { class: "subject-code" }, h("span", { class: "code-tag", text: code })) : null,
        nonEmpty(meta.description) ? h("p", { class: "lead", text: meta.description }) : null,
        info),
      h("div", { class: "toolbar" },
        h("label", { class: "search-field", for: "material-search" }, h("span", { class: "sr-only", text: "Search materials" }), icon("search"), search),
        h("div", { class: "toolbar-actions" }, expandBtn, collapseBtn)),
      status, out));
    paint();
  }

  function metaRow(label, value) {
    if (!nonEmpty(value)) return null;
    return h("div", null, h("dt", { text: label }), h("dd", { text: value }));
  }

  /* ---- Faculty profile --------------------------------------------------- */
  function profileSection(id, title, content) {
    return h("section", { class: "panel", id: id, "aria-labelledby": id + "-h" }, h("h2", { id: id + "-h", text: title }), content);
  }
  function tagList(items) {
    var ul = h("ul", { class: "tags" });
    items.forEach(function (t) { ul.appendChild(h("li", { class: "tag", text: t })); });
    return ul;
  }

  function initProfile() {
    var root = $("#profile-root");
    var links = FAC.links || {};
    var contact = FAC.contact || {};
    var site = httpUrl(COLLEGE.website);

    var linkDefs = [
      { key: "linkedin", label: "LinkedIn" }, { key: "googleScholar", label: "Google Scholar" },
      { key: "orcid", label: "ORCID" }, { key: "personalWebsite", label: "Personal website" }
    ];
    var profileLinks = linkDefs.map(function (d) { var u = httpUrl(links[d.key]); return u ? { label: d.label, url: u } : null; }).filter(Boolean);

    var side = h("aside", { class: "profile-card" },
      photoElement("profile-photo"),
      h("h1", { text: FAC.name || "" }),
      nonEmpty(FAC.designation) ? h("p", { class: "profile-role", text: FAC.designation }) : null,
      nonEmpty(FAC.department) ? h("p", { text: FAC.department }) : null,
      h("p", { class: "muted", text: COLLEGE.name || "" }));

    var main = h("div", { class: "profile-main" });
    if (nonEmpty(FAC.bio)) main.appendChild(profileSection("about", "About", h("p", { text: FAC.bio })));

    var facts = h("dl", { class: "meta-grid" }, metaRow("Educational qualifications", FAC.qualifications), metaRow("Teaching experience", FAC.experience));
    if (nonEmpty(FAC.qualifications) || nonEmpty(FAC.experience)) main.appendChild(profileSection("background", "Qualifications and experience", facts));

    var exp = list(FAC.expertise);
    if (exp.length) main.appendChild(profileSection("expertise", "Areas of expertise", tagList(exp)));
    var ri = list(FAC.researchInterests);
    if (ri.length) main.appendChild(profileSection("research", "Research interests", tagList(ri)));

    var pubs = list(FAC.publications);
    if (pubs.length) {
      var ol = h("ol", { class: "plain-list" });
      pubs.forEach(function (p) {
        if (typeof p === "string") { ol.appendChild(h("li", { text: p })); return; }
        if (!p || !nonEmpty(p.title)) return;
        var u = httpUrl(p.link);
        ol.appendChild(h("li", null,
          u ? h("a", { href: u, target: "_blank", rel: "noopener noreferrer", text: p.title }) : h("strong", { text: p.title }),
          h("span", { class: "muted", text: [p.authors, p.venue, p.year].filter(nonEmpty).map(function (x) { return " · " + x; }).join("") })));
      });
      main.appendChild(profileSection("publications", "Research publications", ol));
    }

    var ach = list(FAC.achievements);
    if (ach.length) {
      var ul = h("ul", { class: "check-list" });
      ach.forEach(function (a) { ul.appendChild(h("li", null, icon("award"), h("span", { text: String(a) }))); });
      main.appendChild(profileSection("achievements", "Professional achievements", ul));
    }

    if (profileLinks.length) {
      var ll = h("ul", { class: "link-list" });
      profileLinks.forEach(function (l) { ll.appendChild(h("li", null, h("a", { class: "btn", href: l.url, target: "_blank", rel: "noopener noreferrer" }, icon("link"), l.label))); });
      main.appendChild(profileSection("links", "Professional profiles", ll));
    }

    // Contact (always shown; falls back to the college website if no personal contact is public)
    var cl = h("ul", { class: "contact-list" });
    if (nonEmpty(contact.email) && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact.email)) {
      cl.appendChild(h("li", null, icon("mail"), h("a", { href: "mailto:" + contact.email, text: contact.email })));
    }
    if (nonEmpty(contact.phone) && /^[+\d][\d\s().-]{5,}$/.test(contact.phone)) {
      cl.appendChild(h("li", null, icon("phone"), h("a", { href: "tel:" + contact.phone.replace(/[^\d+]/g, ""), text: contact.phone })));
    }
    if (site) cl.appendChild(h("li", null, icon("external"), h("a", { href: site, target: "_blank", rel: "noopener noreferrer", text: (COLLEGE.name || "College") + " website" })));
    if (cl.children.length) main.appendChild(profileSection("contact", "Contact", cl));

    clear(root).appendChild(h("div", { class: "container profile-layout" }, side, main));

    // Honour #contact when arriving from the nav (content was rendered after load).
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }

  /* ======================================================================
     START
     ====================================================================== */

  function init() {
    applyColors();
    setMode(currentMode());
    document.title = (CFG.siteTitle || "Faculty Learning Portal") + (document.body.getAttribute("data-title") ? " — " + document.body.getAttribute("data-title") : "");
    renderBanner();
    renderHeader();
    renderFooter();

    // Browsers block fetch() of local files, so the site must be served over HTTP.
    if (location.protocol === "file:") {
      var main = $("#main");
      if (main && document.body.getAttribute("data-page") !== "profile") {
        var target = main.querySelector("#results, #subject-root, #current-subjects") || main;
        clear(target).appendChild(stateBox("error", "This site must be opened through a web server",
          "You opened the page directly from your files. Start a local server (for example VS Code Live Server, or \"python -m http.server\") and open the http:// address instead. See README.md."));
        if (document.body.getAttribute("data-page") === "home") { var qa = $("#quick-access"); if (qa) clear(qa); }
        return;
      }
    }

    var page = document.body.getAttribute("data-page");
    var controllers = { home: initHome, subjects: initSubjects, subject: initSubject, archive: initArchive, profile: initProfile };
    if (controllers[page]) controllers[page]();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
