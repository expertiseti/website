/* ExpertiseTI — site scripts (no dependencies) */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var LANG = (document.documentElement.lang || "en").slice(0, 2) === "fr" ? "fr" : "en";
  var BODY = document.body;

  var T = {
    en: {
      types: { "permanent": "Permanent", "contract": "Contract", "contract-to-hire": "Contract-to-hire" },
      modes: { "onsite": "On site", "hybrid": "Hybrid", "remote": "Remote" },
      posted: "Posted on", ref: "Reference", resp: "Responsibilities", req: "Requirements", assets: "Assets",
      details: "View details", hide: "Hide details", apply: "Apply now",
      count1: "1 opening", countN: "{n} openings", none: "No openings match your search.",
      draft: "Draft", spontaneous: "Spontaneous application",
      sending: "Sending…",
      notConfigured: "This form is not connected yet. Please write to us at {email}.",
      error: "Sorry, an error occurred. Please try again or write to us at {email}.",
      soon: "Coming soon"
    },
    fr: {
      types: { "permanent": "Permanent", "contract": "Contractuel", "contract-to-hire": "Contrat menant à l’embauche" },
      modes: { "onsite": "Sur place", "hybrid": "Hybride", "remote": "Télétravail" },
      posted: "Publiée le", ref: "Référence", resp: "Responsabilités", req: "Exigences", assets: "Atouts",
      details: "Voir les détails", hide: "Masquer les détails", apply: "Postuler",
      count1: "1 offre", countN: "{n} offres", none: "Aucune offre ne correspond à votre recherche.",
      draft: "Brouillon", spontaneous: "Candidature spontanée",
      sending: "Envoi en cours…",
      notConfigured: "Ce formulaire n’est pas encore activé. Veuillez nous écrire à {email}.",
      error: "Une erreur s’est produite. Veuillez réessayer ou nous écrire à {email}.",
      soon: "Bientôt disponible"
    }
  }[LANG];

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function L(v) { return v && typeof v === "object" && !Array.isArray(v) ? (v[LANG] || v.en || "") : (v || ""); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  var EMAIL = CFG.email || "info@expertiseti.ca";

  /* ---------- Company name (config.js → brand) ---------- */
  (function () {
    var OLD = "ExpertiseTI", br = CFG.brand || {}, name = (br.name || OLD).trim(), accent = br.accent || "";
    if (name !== OLD) {
      var vowel = /^[aeiouyhàâéèêëîïôöùûü]/i.test(name);
      var swap = function (s) {
        if (s.indexOf(OLD) === -1) return s;
        if (!vowel) s = s.replace(/\b([dD])[’']ExpertiseTI/g, "$1e " + OLD).replace(/\b([qQ])u[’']ExpertiseTI/g, "$1ue " + OLD);
        return s.split(OLD).join(name);
      };
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) { if (n.nodeValue.indexOf(OLD) !== -1 && !n.parentNode.closest("script,style")) n.nodeValue = swap(n.nodeValue); }
      document.title = swap(document.title);
      $$("meta[content],[aria-label],[alt],[data-success],input[value]").forEach(function (el) {
        ["content", "aria-label", "alt", "data-success", "value"].forEach(function (a) { var v = el.getAttribute(a); if (v && v.indexOf(OLD) !== -1 && !/^https?:/.test(v)) el.setAttribute(a, swap(v)); });
      });
    }
    $$("[data-brand]").forEach(function (el) {
      if (accent && name.slice(-accent.length) === accent) { el.textContent = name.slice(0, -accent.length); var sp = document.createElement("span"); sp.textContent = accent; el.appendChild(sp); }
      else { el.textContent = name; }
    });
  })();

  /* ---------- Language preference ---------- */
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  $$("[data-lang-switch]").forEach(function (a) {
    a.addEventListener("click", function () { store("eti-lang", a.getAttribute("data-lang-switch")); });
  });
  // First visit on the English home page with a French browser → French home page
  if (BODY.hasAttribute("data-autolang") && !read("eti-lang")) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    if (/^fr/i.test(nav)) { store("eti-lang", "fr"); window.location.replace(BODY.getAttribute("data-autolang")); return; }
  }

  /* ---------- Header ---------- */
  var header = $(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var toggle = $(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = BODY.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".main-nav a").forEach(function (a) { a.addEventListener("click", function () { BODY.classList.remove("nav-open"); toggle.setAttribute("aria-expanded", "false"); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { BODY.classList.remove("nav-open"); toggle.setAttribute("aria-expanded", "false"); } });
  }

  /* ---------- Config: email, phone, social, year ---------- */
  $$("[data-email]").forEach(function (el) { el.textContent = EMAIL; if (el.tagName === "A") el.href = "mailto:" + EMAIL; });
  $$("[data-phone-wrap]").forEach(function (w) {
    if (CFG.phone) {
      w.hidden = false;
      $$("[data-phone]", w).forEach(function (el) { el.textContent = CFG.phone; if (el.tagName === "A") el.href = "tel:" + CFG.phone.replace(/[^\d+]/g, ""); });
    } else { w.hidden = true; }
  });
  var social = CFG.social || {};
  $$("[data-social]").forEach(function (a) {
    var key = a.getAttribute("data-social"), url = social[key];
    if (url === null) { var li = a.closest("li"); (li || a).remove(); return; }
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    else { a.classList.add("is-placeholder"); a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.title = a.getAttribute("aria-label") + " — " + T.soon; }
  });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add("is-visible"); }); }

  /* ---------- Services side-nav active state ---------- */
  var sNav = $$(".service-nav a");
  if (sNav.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { sNav.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); }); }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".service-detail[id]").forEach(function (s) { so.observe(s); });
  }

  /* ---------- Jobs ---------- */
  var params = new URLSearchParams(window.location.search);
  var preview = params.get("preview") === "1";
  var ALL = (window.JOBS || []).filter(function (j) { return j && j.id && (preview || !j.draft); })
    .sort(function (a, b) { return String(b.posted).localeCompare(String(a.posted)); });
  var applyUrl = BODY.getAttribute("data-apply-url") || "apply.html";

  var ICON = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    brief: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    try { return d.toLocaleDateString(LANG === "fr" ? "fr-CA" : "en-CA", { year: "numeric", month: "long", day: "numeric" }); }
    catch (e) { return iso; }
  }
  function list(items) { return "<ul>" + (items || []).map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>"; }

  function jobCard(j, compact) {
    var link = applyUrl + "?job=" + encodeURIComponent(j.id);
    var meta = '<ul class="job-meta">' +
      '<li>' + ICON.pin + esc(L(j.location)) + '</li>' +
      '<li>' + ICON.brief + esc(T.types[j.type] || j.type) + '</li>' +
      '<li>' + ICON.home + esc(T.modes[j.mode] || j.mode) + '</li>' +
      (compact ? "" : '<li>' + ICON.cal + esc(T.posted) + " " + esc(fmtDate(j.posted)) + '</li>') +
      '</ul>';
    var draft = j.draft ? '<span class="badge-draft">' + T.draft + '</span>' : "";
    if (compact) {
      return '<li class="card job-mini"><h3>' + esc(L(j.title)) + draft + '</h3>' + meta +
        '<p>' + esc(L(j.summary)) + '</p><a class="link-arrow" href="' + link + '">' + T.apply + ICON.arrow + '</a></li>';
    }
    var detId = "job-det-" + esc(j.id);
    var hasA = j.assets && L(j.assets).length;
    return '<li class="job" id="' + esc(j.id) + '">' +
      '<div class="job-top"><h3>' + esc(L(j.title)) + draft + '</h3><span class="job-ref">' + T.ref + (LANG === "fr" ? "\u00a0: " : ": ") + esc(j.id.toUpperCase()) + '</span></div>' +
      meta + '<p class="job-summary">' + esc(L(j.summary)) + '</p>' +
      '<div class="job-details" id="' + detId + '">' +
        '<div><h4>' + T.resp + '</h4>' + list(L(j.responsibilities)) + '</div>' +
        '<div><h4>' + T.req + '</h4>' + list(L(j.requirements)) +
        (hasA ? '<h4>' + T.assets + '</h4>' + list(L(j.assets)) : "") + '</div>' +
      '</div>' +
      '<div class="job-actions"><button type="button" class="btn btn--outline btn--sm" aria-expanded="false" aria-controls="' + detId + '" data-toggle-job>' + T.details + '</button>' +
      '<a class="btn btn--navy btn--sm" href="' + link + '">' + T.apply + ICON.arrow + '</a></div></li>';
  }

  // Jobs page
  var jobList = $("#job-list");
  if (jobList) {
    var q = $("#job-search"), ft = $("#job-type"), fm = $("#job-mode"), count = $("#job-count"), empty = $("#job-empty");
    var render = function () {
      var term = (q && q.value || "").trim().toLowerCase();
      var type = ft ? ft.value : "", mode = fm ? fm.value : "";
      var res = ALL.filter(function (j) {
        if (type && j.type !== type) return false;
        if (mode && j.mode !== mode) return false;
        if (!term) return true;
        var hay = [L(j.title), L(j.summary), L(j.location), (L(j.requirements) || []).join(" "), (L(j.responsibilities) || []).join(" ")].join(" ").toLowerCase();
        return hay.indexOf(term) !== -1;
      });
      jobList.innerHTML = res.map(function (j) { return jobCard(j, false); }).join("");
      if (count) count.textContent = res.length === 1 ? T.count1 : fmt(T.countN, { n: res.length });
      if (empty) { empty.hidden = res.length !== 0; if (!ALL.length && empty.getAttribute("data-none")) empty.firstElementChild.textContent = empty.getAttribute("data-none"); }
    };
    [q, ft, fm].forEach(function (el) { if (el) el.addEventListener("input", render); });
    jobList.addEventListener("click", function (e) {
      var b = e.target.closest("[data-toggle-job]"); if (!b) return;
      var card = b.closest(".job"), open = card.classList.toggle("is-open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.textContent = open ? T.hide : T.details;
    });
    render();
    if (window.location.hash) { var t = document.getElementById(window.location.hash.slice(1)); if (t) { var bt = $("[data-toggle-job]", t); if (bt) bt.click(); t.scrollIntoView(); } }
  }

  // Home: latest jobs
  var latest = $("#latest-jobs");
  if (latest) {
    var top = ALL.slice(0, 3);
    if (top.length) { latest.innerHTML = top.map(function (j) { return jobCard(j, true); }).join(""); }
    else { latest.hidden = true; var le = $("#latest-empty"); if (le) le.hidden = false; }
  }

  // Apply page: position select
  var posSel = $("#position");
  if (posSel) {
    ALL.forEach(function (j) {
      var o = document.createElement("option");
      o.value = j.id + " — " + (j.title.en || L(j.title));
      o.textContent = L(j.title) + " (" + j.id.toUpperCase() + ")";
      o.setAttribute("data-id", j.id);
      posSel.appendChild(o);
    });
    var want = params.get("job");
    if (want) { $$("option", posSel).forEach(function (o) { if (o.getAttribute("data-id") === want) o.selected = true; }); }
    var subj = $("#apply-subject");
    var upd = function () { if (subj) subj.value = (LANG === "fr" ? "Candidature : " : "Application: ") + posSel.value; };
    posSel.addEventListener("change", upd); upd();
  }

  // CV upload vs link
  var up = $("[data-cv-upload]"), lk = $("[data-cv-link]");
  if (up && lk) {
    if (CFG.cvUpload) { up.hidden = false; lk.hidden = true; $("input", up).required = true; }
    else { up.hidden = true; $("input", up).disabled = true; lk.hidden = false; }
  }

  // Contact: preselect request type from ?type=
  var typeSel = $("#request-type");
  if (typeSel && params.get("type")) {
    $$("option", typeSel).forEach(function (o) { if (o.getAttribute("data-key") === params.get("type")) o.selected = true; });
  }

  /* ---------- Forms (Formspree) ---------- */
  $$("form[data-formspree]").forEach(function (form) {
    var key = form.getAttribute("data-formspree");
    var endpoint = (CFG.formspree || {})[key] || "";
    form.setAttribute("action", endpoint);
    var status = $(".form-status", form);
    var btn = $("button[type=submit]", form);
    var btnLabel = btn ? btn.innerHTML : "";

    function show(type, msg) { status.className = "form-status is-" + type; status.textContent = msg; status.setAttribute("tabindex", "-1"); status.focus({ preventScroll: false }); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      $$(".field", form).forEach(function (f) { f.classList.remove("has-error"); });
      if (!form.checkValidity()) {
        $$(":invalid", form).forEach(function (el) { var f = el.closest(".field"); if (f) f.classList.add("has-error"); });
        form.reportValidity(); return;
      }
      if (!endpoint || /YOUR_/.test(endpoint)) { show("error", fmt(T.notConfigured, { email: EMAIL })); return; }
      btn.disabled = true; btn.textContent = T.sending;
      fetch(endpoint, { method: "POST", body: new FormData(form), headers: { "Accept": "application/json" } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok) { form.reset(); show("success", form.getAttribute("data-success")); $$(".field, .consent", form).forEach(function (f) { f.classList.remove("has-error"); }); }
          else {
            var m = res.d && res.d.errors ? res.d.errors.map(function (x) { return x.message; }).join(" ") : "";
            show("error", fmt(T.error, { email: EMAIL }) + (m ? " (" + m + ")" : ""));
          }
        })
        .catch(function () { show("error", fmt(T.error, { email: EMAIL })); })
        .then(function () { btn.disabled = false; btn.innerHTML = btnLabel; if (posSel) posSel.dispatchEvent(new Event("change")); });
    });
  });
})();
