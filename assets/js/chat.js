/* Virtual assistant: chat widget + help-centre page.
   Runs entirely in the browser. Answers come from assets/js/chat-kb-en.js / chat-kb-fr.js.
   Nothing is sent anywhere unless the visitor uses "Leave a message" (Formspree contact form). */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var LANG = (document.documentElement.lang || "en").slice(0, 2) === "fr" ? "fr" : "en";
  var BODY = document.body;
  var PAGES = {}; try { PAGES = JSON.parse(BODY.getAttribute("data-pages") || "{}"); } catch (e) {}
  var ASSETS = BODY.getAttribute("data-assets") || "assets/";
  var EMAIL = CFG.email || "info@expertiseti.ca";
  var OLD = "ExpertiseTI", BRAND = ((CFG.brand || {}).name || OLD).trim();
  var STORE = "site-chat-" + LANG;

  var T = {
    en: {
      title: "Virtual assistant", sub: "Automated answers · " + OLD, open: "Open the chat assistant", close: "Close", restart: "Start over",
      ph: "Type your question…", send: "Send", note: "Automated assistant. Please do not share sensitive information.",
      teaser: "Questions? Ask our virtual assistant.",
      welcome: "Hello! I am the " + OLD + " virtual assistant. I answer common questions automatically, about our services, recruitment, job openings and how to reach us. What would you like to know?",
      chips: [["Our services", "What services do you offer?"], ["Hire talent", "What recruitment services do you offer?"], ["Job openings", "What jobs are available?"], ["How to apply", "How do I apply?"], ["Contact us", "How can I contact you?"]],
      mean: "I want to be sure I understand. Did you mean:", related: "Related questions",
      fb1: "I do not have an answer to that yet. Try rephrasing your question, or choose a topic:",
      fb2: "I still cannot find an answer to that. The best next step is to leave a message for our team; they will reply by email.",
      leave: "Leave a message", helpful: "Was this helpful?", yes: "Yes", no: "No", fbThanks: "Thank you for your feedback!",
      fbSorry: "Sorry about that. Would you like to leave a message for our team? They will reply by email.",
      fIntro: "Leave your details and your question. A member of our team will reply by email.",
      fName: "Your name", fEmail: "Your email", fMsg: "Your message", fSend: "Send message", fCancel: "Cancel", fSending: "Sending…",
      fNote: "By sending, you agree that we use this information to reply to you, as described in our privacy policy.",
      fSent: "Thank you! Your message has been sent. Our team will reply by email.",
      fOff: "Messages cannot be sent from the chat yet. Please use the contact form or write to {email}.",
      fErr: "Sorry, the message could not be sent. Please use the contact form or write to {email}.",
      fCancelled: "No problem. What else can I help you with?",
      all: "Browse all questions", phone: "You can also call us at {phone}.", subj: "Message from the chat assistant (EN)",
      links: { contact: "Contact us", jobs: "View job openings", apply: "Apply", services: "Our services", employers: "Recruitment services", about: "About us", privacy: "Privacy policy", help: "Help centre", webdesign: "Web design and prices", product: "Our product", svc: "See this service" },
      hResults: "{n} results", hNone: "No question matches your search. Try other words, or ask the assistant.", hCount: "{n} questions"
    },
    fr: {
      title: "Assistant virtuel", sub: "Réponses automatisées · " + OLD, open: "Ouvrir l’assistant virtuel", close: "Fermer", restart: "Recommencer",
      ph: "Écrivez votre question…", send: "Envoyer", note: "Assistant automatisé. Veuillez ne pas transmettre de renseignements sensibles.",
      teaser: "Des questions? Posez-les à notre assistant virtuel.",
      welcome: "Bonjour! Je suis l’assistant virtuel d’" + OLD + ". Je réponds automatiquement aux questions courantes sur nos services, le recrutement, les offres d’emploi et la façon de nous joindre. Que souhaitez-vous savoir?",
      chips: [["Nos services", "Quels services offrez-vous?"], ["Recruter des talents", "Quels services de recrutement offrez-vous?"], ["Offres d’emploi", "Quels emplois sont offerts?"], ["Comment postuler", "Comment postuler?"], ["Nous joindre", "Comment puis-je vous joindre?"]],
      mean: "Je veux être certain de bien comprendre. Vouliez-vous dire :", related: "Questions connexes",
      fb1: "Je n’ai pas encore de réponse à cette question. Essayez de la reformuler ou choisissez un sujet :",
      fb2: "Je ne trouve toujours pas de réponse. Le mieux est de laisser un message à notre équipe, qui vous répondra par courriel.",
      leave: "Laisser un message", helpful: "Cette réponse vous a-t-elle été utile?", yes: "Oui", no: "Non", fbThanks: "Merci de votre rétroaction!",
      fbSorry: "Nous en sommes désolés. Souhaitez-vous laisser un message à notre équipe? Elle vous répondra par courriel.",
      fIntro: "Laissez vos coordonnées et votre question. Un membre de notre équipe vous répondra par courriel.",
      fName: "Votre nom", fEmail: "Votre courriel", fMsg: "Votre message", fSend: "Envoyer le message", fCancel: "Annuler", fSending: "Envoi en cours…",
      fNote: "En envoyant ce message, vous acceptez que nous utilisions ces renseignements pour vous répondre, comme le décrit notre politique de confidentialité.",
      fSent: "Merci! Votre message a bien été envoyé. Notre équipe vous répondra par courriel.",
      fOff: "L’envoi de messages à partir du clavardage n’est pas encore activé. Veuillez utiliser le formulaire de contact ou écrire à {email}.",
      fErr: "Désolé, le message n’a pas pu être envoyé. Veuillez utiliser le formulaire de contact ou écrire à {email}.",
      fCancelled: "Aucun problème. Puis-je vous aider avec autre chose?",
      all: "Voir toutes les questions", phone: "Vous pouvez aussi nous appeler au {phone}.", subj: "Message provenant de l’assistant virtuel (FR)",
      links: { contact: "Nous joindre", jobs: "Voir les offres d’emploi", apply: "Postuler", services: "Nos services", employers: "Services de recrutement", about: "À propos", privacy: "Politique de confidentialité", help: "Centre d’aide", webdesign: "Conception Web et prix", product: "Notre produit", svc: "Voir ce service" },
      hResults: "{n} résultats", hNone: "Aucune question ne correspond à votre recherche. Essayez d’autres mots ou posez votre question à l’assistant.", hCount: "{n} questions"
    }
  }[LANG];

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function brand(s) {
    if (BRAND === OLD || s.indexOf(OLD) === -1) return s;
    if (!/^[aeiouyhàâéèêëîïôöùûü]/i.test(BRAND)) s = s.replace(/\b([dD])[’']ExpertiseTI/g, "$1e " + OLD).replace(/\b([qQ])u[’']ExpertiseTI/g, "$1ue " + OLD);
    return s.split(OLD).join(BRAND);
  }
  function rich(s) {
    s = esc(brand(s)).replace(/\{phone\}/g, esc(CFG.phone || ""));
    return s.replace(/\{email\}/g, '<a href="mailto:' + esc(EMAIL) + '">' + esc(EMAIL) + "</a>");
  }
  function linkOf(key) {
    var p = key.split("#"), url = PAGES[p[0]]; if (!url) return null;
    return { url: url + (p[1] ? "#" + p[1] : ""), label: p[1] ? T.links.svc : (T.links[p[0]] || p[0]) };
  }
  var ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 16-3-7z"/></svg>'
  };

  /* ======================================================================
     Matching engine
     ====================================================================== */
  var STOP = {
    en: "a an the is are am was do does did you your yours we our us i me my mine to of in on for with and or it its this that these those be been can could would will shall should may how what which who whom when where please there any some have has had about from at as by if so tell want need looking look like get got im id ive e s t",
    fr: "le la les l un une des du de d et ou a au aux en dans pour par sur avec ce cet cette ces c est sont etes suis sommes je j me m moi mon ma mes nous notre nos vous votre vos il elle ils elles on que qu qui quoi quel quelle quels quelles comment quand s plait y se ne n pas plus puis peut peux pouvez pouvons avez avons ai as ont t il faut svp aimerais voudrais veux voulons cherche cherchons besoin faire fait faites si"
  }[LANG].split(" ").reduce(function (o, w) { o[w] = 1; return o; }, {});
  var SYN = {
    en: { resume: "cv", curriculum: "cv", jobs: "job", position: "job", positions: "job", opening: "job", openings: "job", vacancy: "job", vacancies: "job", career: "job", careers: "job", employment: "job",
      cost: "price", costs: "price", rate: "price", rates: "price", fee: "price", fees: "price", pricing: "price", prices: "price", charge: "price", expensive: "price",
      hire: "recruit", hiring: "recruit", staffing: "recruit", recruiter: "recruit", mail: "email", telephone: "phone", call: "phone", calling: "phone",
      apply: "applica", applying: "applica", applied: "applica", remotely: "remote", wfh: "remote", reach: "contact", touch: "contact", speak: "talk", chat: "talk",
      person: "human", agent: "human", someone: "human", representative: "human", somebody: "human", quote: "quote", estimate: "quote", proposal: "quote", quotation: "quote",
      developer: "devlpr", developers: "devlpr", programmer: "devlpr", architecture: "archtur", bot: "robot", chatbot: "robot", free: "price", firm: "company", organisation: "organiz", sme: "small", smes: "small", ai: "ai", office: "office", located: "locatio", address: "locatio" },
    fr: { emplois: "emploi", poste: "emploi", postes: "emploi", offre: "emploi", offres: "emploi", carriere: "emploi", carrieres: "emploi", job: "emploi", jobs: "emploi",
      tarif: "prix", tarifs: "prix", cout: "prix", couts: "prix", coute: "prix", coutent: "prix", honoraires: "prix", frais: "prix", taux: "prix", cher: "prix",
      embauche: "recrute", embaucher: "recrute", embauchez: "recrute", embauchons: "recrute", dotation: "recrute", email: "courrie", mail: "courrie", courriel: "courrie",
      appeler: "telepho", appel: "telepho", rappeler: "telepho", candidature: "postule", candidatures: "postule", appliquer: "postule", teletravail: "distanc", maison: "distanc",
      contacter: "joindre", contact: "joindre", ecrire: "joindre", discuter: "parler", personne: "humain", agent: "humain", quelqu: "humain", gestionnaire: "gestnr", gestionnaires: "gestnr", developpeur: "devlpr", developpeurs: "devlpr", developpeuse: "devlpr", architecture: "archtur",
      soumission: "soumiss", estimation: "soumiss", proposition: "soumiss", devis: "soumiss", entreprise: "entrepr", firme: "entrepr", compagnie: "entrepr", pme: "petite", resume: "cv", tableaux: "tabbord", gratuit: "prix", gratuits: "prix", bot: "robot", chatbot: "robot", programmeur: "devlpr" }
  }[LANG];

  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\.net\b/g, " dotnet ").replace(/[’'`\-\/]/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  }
  function stem(w) {
    if (SYN[w]) return SYN[w];
    if (w.length > 3 && w.charAt(w.length - 1) === "s" && w.charAt(w.length - 2) !== "s") w = w.slice(0, -1);
    if (SYN[w]) return SYN[w];
    return w.length > 7 ? w.slice(0, 7) : w;
  }
  function toks(s) {
    var all = norm(s).split(" ").filter(Boolean), kept = all.filter(function (w) { return !STOP[w]; });
    var out = {}, list = (kept.length ? kept : all).map(stem);
    list.forEach(function (w) { out[w] = 1; });
    return Object.keys(out);
  }

  var KB = null, INDEX = [], IDF = {}, VOCAB = [], waiters = [], loading = false;
  function buildIndex() {
    var df = {}, n = 0;
    KB.items.forEach(function (it, i) {
      it.q.forEach(function (q) { var t = toks(q); INDEX.push({ i: i, t: t, n: norm(q) }); n++; t.forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
    });
    Object.keys(df).forEach(function (w) { IDF[w] = Math.log(1 + n / df[w]); });
    VOCAB = Object.keys(df);
    INDEX.forEach(function (v) { var s = 0; v.t.forEach(function (w) { s += IDF[w]; }); v.len = Math.sqrt(s) || 1; });
  }
  function near(a, b) {           // edit distance ≤ 1
    var la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
    var i = 0, j = 0, diff = 0;
    while (i < la && j < lb) {
      if (a.charAt(i) === b.charAt(j)) { i++; j++; continue; }
      if (++diff > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return diff + (la - i) + (lb - j) <= 1;
  }
  function search(text, limit) {
    var q = toks(text), nq = norm(text), qs = 0, qw = {};
    q.forEach(function (w) {
      if (!IDF[w] && w.length >= 6) { for (var k = 0; k < VOCAB.length; k++) if (near(w, VOCAB[k])) { w = VOCAB[k]; break; } }
      if (IDF[w]) { qw[w] = 1; } else { qs += 5; }                   // unknown words lower the score
    });
    Object.keys(qw).forEach(function (w) { qs += IDF[w]; });
    var ql = Math.sqrt(qs) || 1, best = {};
    INDEX.forEach(function (v) {
      var dot = 0; for (var k = 0; k < v.t.length; k++) if (qw[v.t[k]]) dot += IDF[v.t[k]];
      if (!dot) return;
      var sc = v.n === nq ? 1.01 : Math.min(1, dot / (ql * v.len));
      if (!best[v.i] || sc > best[v.i]) best[v.i] = sc;
    });
    return Object.keys(best).map(function (i) { return { i: +i, s: best[i] }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, limit || 5);
  }
  function loadKB(cb) {
    if (KB) return cb();
    waiters.push(cb); if (loading) return; loading = true;
    var s = document.createElement("script"); s.src = ASSETS + "js/chat-kb-" + LANG + ".js";
    s.onload = function () { KB = window.CHAT_KB || { items: [], cats: [] }; buildIndex(); waiters.splice(0).forEach(function (f) { f(); }); };
    s.onerror = function () { KB = { items: [], cats: [] }; waiters.splice(0).forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function flag(it, f) { return (" " + (it.f || "") + " ").indexOf(" " + f + " ") !== -1; }

  /* ======================================================================
     Widget
     ====================================================================== */
  var state = { open: false, log: [], fails: 0, teased: false };
  try { var saved = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (saved && saved.log) state = saved; } catch (e) {}
  function save() { try { state.log = state.log.slice(-40); sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  var launcher = el("button", "chat-launcher", ICON.chat + '<span class="sr-only">' + esc(T.open) + "</span>");
  launcher.type = "button"; launcher.setAttribute("aria-expanded", "false"); launcher.setAttribute("aria-controls", "chat-panel");
  var teaser = el("div", "chat-teaser", '<button type="button" class="chat-teaser-text">' + esc(T.teaser) + '</button><button type="button" class="chat-teaser-x" aria-label="' + esc(T.close) + '">' + ICON.x + "</button>");
  var panel = el("section", "chat-panel"); panel.id = "chat-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", T.title); panel.hidden = true;
  panel.innerHTML =
    '<header class="chat-head"><img src="' + esc(ASSETS) + 'img/logo.svg" alt="" width="38" height="38"><div><strong>' + esc(T.title) + "</strong><span>" + esc(brand(T.sub)) + "</span></div>" +
    '<button type="button" class="chat-icon" data-act="restart" title="' + esc(T.restart) + '" aria-label="' + esc(T.restart) + '">' + ICON.redo + "</button>" +
    '<button type="button" class="chat-icon" data-act="close" title="' + esc(T.close) + '" aria-label="' + esc(T.close) + '">' + ICON.x + "</button></header>" +
    '<div class="chat-log" role="log" aria-live="polite" tabindex="0"></div>' +
    '<form class="chat-form" autocomplete="off"><label class="sr-only" for="chat-input">' + esc(T.ph) + '</label><input id="chat-input" type="text" maxlength="300" placeholder="' + esc(T.ph) + '"><button type="submit" aria-label="' + esc(T.send) + '">' + ICON.send + "</button></form>" +
    '<p class="chat-note">' + esc(T.note) + "</p>";
  BODY.appendChild(teaser); BODY.appendChild(launcher); BODY.appendChild(panel);
  var log = panel.querySelector(".chat-log"), input = panel.querySelector("#chat-input"), form = panel.querySelector(".chat-form");

  function scroll() { log.scrollTop = log.scrollHeight; }
  function chipRow(list, cls) {
    var row = el("div", "chat-chips" + (cls ? " " + cls : ""));
    list.forEach(function (c) { var b = el("button", "chat-chip", esc(c[0])); b.type = "button"; b.setAttribute("data-ask", c[1]); row.appendChild(b); });
    return row;
  }
  function draw(m, fresh) {
    var wrap = el("div", "chat-msg chat-msg--" + (m.r === "u" ? "user" : "bot"));
    wrap.appendChild(el("div", "chat-bubble", m.r === "u" ? esc(m.t) : rich(m.t)));
    if (m.l && m.l.length) {
      var lr = el("div", "chat-links");
      m.l.forEach(function (k) { var L = linkOf(k); if (L) { var a = el("a", "chat-link", esc(L.label)); a.href = L.url; lr.appendChild(a); } });
      if (lr.childNodes.length) wrap.appendChild(lr);
    }
    if (m.c && m.c.length) { if (m.ct) wrap.appendChild(el("p", "chat-sub", esc(m.ct))); wrap.appendChild(chipRow(m.c, m.cc)); }
    if (m.ho) { var hb = el("button", "chat-chip chat-chip--cta", esc(T.leave)); hb.type = "button"; hb.setAttribute("data-act", "handoff"); var hr = el("div", "chat-chips"); hr.appendChild(hb); wrap.appendChild(hr); }
    if (m.fbk && fresh) {
      var fb = el("div", "chat-fb", "<span>" + esc(T.helpful) + '</span><button type="button" data-fb="1">' + esc(T.yes) + '</button><button type="button" data-fb="0">' + esc(T.no) + "</button>");
      wrap.appendChild(fb);
    }
    log.appendChild(wrap); scroll();
    return wrap;
  }
  function push(m) { state.log.push(m); save(); return draw(m, true); }
  function bot(m, delay) {
    var typing = el("div", "chat-msg chat-msg--bot chat-typing", '<div class="chat-bubble"><i></i><i></i><i></i></div>');
    log.appendChild(typing); scroll();
    window.setTimeout(function () { typing.remove(); m.r = "b"; push(m); }, delay == null ? 520 + Math.min(700, m.t.length * 3) : delay);
  }
  function welcome() { bot({ t: T.welcome, c: T.chips, cc: "chat-chips--start" }, 350); }

  function answer(text) {
    loadKB(function () {
      var res = search(text, 6), top = res[0];
      if (top && top.s >= 0.6) {
        var it = KB.items[top.i], t = it.a;
        if (flag(it, "phone") && CFG.phone) t += " " + T.phone;
        var rel = res.slice(1).filter(function (r) { return r.s >= 0.34 && KB.items[r.i].c !== "smalltalk"; }).slice(0, 2).map(function (r) { var q = KB.items[r.i].q[0]; return [q, q]; });
        var m = { t: t, l: it.l || [], ho: flag(it, "handoff"), fbk: it.c !== "smalltalk" && !flag(it, "handoff") };
        if (flag(it, "menu")) { m.c = T.chips; m.cc = "chat-chips--start"; }
        else if (rel.length && it.c !== "smalltalk") { m.c = rel; m.ct = T.related; }
        state.fails = 0; bot(m);
      } else if (top && top.s >= 0.32) {
        var seen = {}, opts = [];
        res.forEach(function (r) { if (r.s >= 0.24 && opts.length < 3 && !seen[r.i] && KB.items[r.i].c !== "smalltalk") { seen[r.i] = 1; var q = KB.items[r.i].q[0]; opts.push([q, q]); } });
        if (opts.length) bot({ t: T.mean, c: opts }); else fallback();
      } else { fallback(); }
    });
  }
  function fallback() {
    state.fails++;
    if (state.fails >= 2) bot({ t: T.fb2, ho: true, l: ["help", "contact"] });
    else bot({ t: T.fb1, c: T.chips, cc: "chat-chips--start", ho: true });
  }
  function ask(text) {
    text = String(text || "").trim(); if (!text) return;
    push({ r: "u", t: text.slice(0, 300) });
    answer(text);
  }

  /* ---------- leave a message (hand-off to the team) ---------- */
  function lastQuestion() { for (var i = state.log.length - 1; i >= 0; i--) if (state.log[i].r === "u") return state.log[i].t; return ""; }
  function handoff() {
    if (log.querySelector(".chat-handoff")) { log.querySelector(".chat-handoff input").focus(); return; }
    var endpoint = (CFG.formspree || {}).contact || "";
    if (!endpoint || /YOUR_/.test(endpoint)) { bot({ t: T.fOff, l: ["contact"] }, 300); return; }
    var wrap = el("div", "chat-msg chat-msg--bot");
    var f = el("form", "chat-bubble chat-handoff",
      "<p>" + esc(T.fIntro) + "</p>" +
      '<label>' + esc(T.fName) + '<input name="name" autocomplete="name" required></label>' +
      '<label>' + esc(T.fEmail) + '<input name="email" type="email" autocomplete="email" required></label>' +
      '<label>' + esc(T.fMsg) + '<textarea name="message" rows="3" required></textarea></label>' +
      '<input type="hidden" name="_subject" value="' + esc(T.subj) + '"><input type="hidden" name="request_type" value="Chat"><input type="text" name="_gotcha" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<small>' + esc(T.fNote) + "</small>" +
      '<div class="chat-handoff-actions"><button type="submit" class="btn btn--primary btn--sm">' + esc(T.fSend) + '</button><button type="button" class="chat-chip" data-act="cancel-handoff">' + esc(T.fCancel) + "</button></div>");
    f.noValidate = false; f.querySelector("textarea").value = lastQuestion();
    wrap.appendChild(f); log.appendChild(wrap); scroll(); f.querySelector("input").focus();
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = f.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = T.fSending;
      fetch(endpoint, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } })
        .then(function (r) { wrap.remove(); bot(r.ok ? { t: T.fSent } : { t: T.fErr, l: ["contact"] }, 200); })
        .catch(function () { wrap.remove(); bot({ t: T.fErr, l: ["contact"] }, 200); });
    });
  }

  /* ---------- open / close ---------- */
  function open(focus) {
    state.open = true; state.teased = true; save();
    panel.hidden = false; launcher.setAttribute("aria-expanded", "true"); BODY.classList.add("chat-open"); teaser.classList.remove("is-on");
    loadKB(function () {});
    if (!log.childNodes.length) { if (state.log.length) state.log.forEach(function (m) { draw(m, false); }); else welcome(); }
    scroll(); if (focus !== false && window.innerWidth > 520) input.focus();
  }
  function close() { state.open = false; save(); panel.hidden = true; launcher.setAttribute("aria-expanded", "false"); BODY.classList.remove("chat-open"); launcher.focus(); }
  function restart() { state.log = []; state.fails = 0; save(); log.innerHTML = ""; welcome(); input.focus(); }

  launcher.addEventListener("click", function () { if (state.open) close(); else open(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value; input.value = ""; ask(v); });
  panel.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b) return;
    var act = b.getAttribute("data-act");
    if (b.hasAttribute("data-ask")) { ask(b.getAttribute("data-ask")); }
    else if (act === "close") close();
    else if (act === "restart") restart();
    else if (act === "handoff") handoff();
    else if (act === "cancel-handoff") { b.closest(".chat-msg").remove(); bot({ t: T.fCancelled }, 200); }
    else if (b.hasAttribute("data-fb")) {
      var row = b.closest(".chat-fb"), good = b.getAttribute("data-fb") === "1";
      row.innerHTML = "<span>" + esc(T.fbThanks) + "</span>";
      if (!good) bot({ t: T.fbSorry, ho: true }, 300);
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.open) close(); });
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest("[data-open-chat]"); if (!o) return;
    e.preventDefault(); open(); var q = o.getAttribute("data-open-chat"); if (q) ask(q);
  });
  teaser.querySelector(".chat-teaser-text").addEventListener("click", function () { open(); });
  teaser.querySelector(".chat-teaser-x").addEventListener("click", function () { teaser.classList.remove("is-on"); state.teased = true; save(); });

  if (state.open && window.innerWidth > 520) open(false);
  else if (!state.teased) window.setTimeout(function () { if (!state.open) teaser.classList.add("is-on"); }, 7000);
  if (/[?&]chat=1/.test(window.location.search)) open();

  window.SiteChat = { open: open, ask: function (q) { open(); ask(q); },
    match: function (q, cb) { loadKB(function () { cb(search(q, 3).map(function (r) { return { score: +Math.min(1, r.s).toFixed(2), question: KB.items[r.i].q[0] }; })); }); } };

  /* ======================================================================
     Help-centre page
     ====================================================================== */
  var root = document.getElementById("help-root");
  if (root) loadKB(function () {
    var box = document.getElementById("help-search"), count = document.getElementById("help-count");
    function item(it) {
      var links = (it.l || []).map(linkOf).filter(Boolean).map(function (L) { return '<a class="chat-link" href="' + esc(L.url) + '">' + esc(L.label) + "</a>"; }).join("");
      return '<details class="help-item"><summary>' + esc(brand(it.q[0])) + "</summary><div><p>" + rich(it.a) + "</p>" + (links ? '<div class="chat-links">' + links + "</div>" : "") + "</div></details>";
    }
    var visible = KB.items.filter(function (it) { return it.c !== "smalltalk" && !flag(it, "nofaq"); });
    function browse() {
      var html = "";
      KB.cats.forEach(function (c) {
        var list = visible.filter(function (it) { return it.c === c[0]; }); if (!list.length || !c[1]) return;
        html += '<section class="help-cat"><h2>' + esc(c[1]) + ' <span>' + T.hCount.replace("{n}", list.length) + "</span></h2>";
        if (list[0].s) {
          var groups = [], map = {};
          list.forEach(function (it) { if (!map[it.s]) { map[it.s] = []; groups.push(it.s); } map[it.s].push(it); });
          html += groups.map(function (g) { return '<details class="help-group"><summary>' + esc(g) + " <span>" + map[g].length + "</span></summary><div>" + map[g].map(item).join("") + "</div></details>"; }).join("");
        } else { html += list.map(item).join(""); }
        html += "</section>";
      });
      root.innerHTML = html; if (count) count.textContent = T.hCount.replace("{n}", visible.length);
    }
    function find(term) {
      var nt = norm(term), ranked = search(term, 40).filter(function (r) { return r.s >= 0.2; }).map(function (r) { return r.i; }), seen = {}, out = [];
      ranked.forEach(function (i) { seen[i] = 1; });
      KB.items.forEach(function (it, i) { if (!seen[i] && nt.length > 2 && (norm(it.q.join(" ")).indexOf(nt) !== -1 || norm(it.a).indexOf(nt) !== -1)) ranked.push(i); });
      ranked.forEach(function (i) { var it = KB.items[i]; if (it.c !== "smalltalk" && !flag(it, "nofaq") && out.length < 30) out.push(it); });
      root.innerHTML = out.length ? '<section class="help-cat">' + out.map(item).join("") + "</section>" : '<div class="empty-state"><p>' + esc(T.hNone) + "</p></div>";
      if (count) count.textContent = T.hResults.replace("{n}", out.length);
    }
    var timer;
    if (box) box.addEventListener("input", function () { window.clearTimeout(timer); timer = window.setTimeout(function () { var v = box.value.trim(); if (v.length > 1) find(v); else browse(); }, 160); });
    browse();
  });
})();
