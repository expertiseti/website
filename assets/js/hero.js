/* Interactive particle hero for the home page. No dependencies.
   Particles form a picture and a word for each service, move away from the
   pointer, and reshape when the visitor types a need or picks a chip. */
(function () {
  var hero = document.querySelector("[data-hero-px]"); if (!hero) return;
  var cv = hero.querySelector("canvas"), tEl = hero.querySelector(".hx-t"); if (!cv || !tEl || !cv.getContext) return;
  var S; try { S = JSON.parse(tEl.textContent); } catch (e) { return; }
  var ctx = cv.getContext("2d"), copy = hero.querySelector(".hero-copy");
  var eb = hero.querySelector("[data-hx=eb]"), hl = hero.querySelector("[data-hx=h]"), sb = hero.querySelector("[data-hx=s]");
  var form = hero.querySelector(".hx-ask"), q = form.querySelector("input"), cta = form.querySelector("button");
  var chips = Array.prototype.slice.call(hero.querySelectorAll(".hx-chips button"));
  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COL = { start: [124, 196, 245], bi: [124, 196, 245], ai: [183, 156, 255], web: [255, 179, 71], talent: [79, 209, 165] };
  var KEY = [
    ["web", /\b(web|site|sites|logo|landing|design|seo|boutique|online|en ligne|vitrine)/],
    ["talent", /\b(talent|hire|hiring|recruit|recrut|job|emploi|cv|candidat|embauch|poste|career|carriere|staff|postul|apply)/],
    ["ai", /(^|[^a-z'’])ai\b|(^|[^a-z])ia\b|\b(automat|chatbot|assistant|robot|intelligence art|machine learning)/],
    ["bi", /\b(bi\b|dashboard|report|rapport|data|donnee|tableau|analy|chiffre|kpi|power ?bi|excel)/]];
  var SEEK = /\b(job|emploi|cv|career|carriere|postul|apply|candidat)/;
  S.start = { e: eb.innerHTML, h: hl.innerHTML, s: sb.innerHTML, c: cta.textContent, u: form.getAttribute("action"), w: "" };
  var W = 0, H = 0, P = [], N = 0, cur = "start", seeker = false, user = false, timer = 0, running = false, visible = true;
  var mx = -9999, my = -9999, shock = null, font = window.getComputedStyle(hl).fontFamily;

  function icon(g, k, w, h) {
    g.clearRect(0, 0, w, h); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineCap = "round"; g.lineJoin = "round";
    var cx = w / 2, t = h * .46, i;
    if (k === "start") {
      g.lineWidth = 7; g.beginPath(); g.arc(cx, h / 2, h * .27, 0, 7); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.ellipse(cx, h / 2, h * .44, h * .15, -.45, 0, 7); g.stroke();
      g.beginPath(); g.arc(cx + h * .37, h / 2 - h * .2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cx, h / 2, h * .1, 0, 7); g.fill(); return;
    }
    if (k === "bi") {
      var b = [.3, .5, .42, .72, .95], bw = w * .075;
      for (i = 0; i < 5; i++) g.fillRect(cx - w * .24 + i * w * .12, t + h * .06 - b[i] * h * .42, bw, b[i] * h * .42);
      g.lineWidth = 5; g.beginPath();
      for (i = 0; i < 5; i++) { var bx = cx - w * .24 + i * w * .12 + bw / 2, by = t - b[i] * h * .42 - 10; if (i) g.lineTo(bx, by); else g.moveTo(bx, by); }
      g.stroke(); g.fillRect(cx - w * .28, t + h * .06, w * .6, 4);
    }
    if (k === "ai") {
      var L = [[3, .26], [4, .5], [3, .74]], pts = [];
      L.forEach(function (l) { for (var j = 0; j < l[0]; j++) pts.push([w * l[1], h * .1 + (j + .5) * (h * .42 / l[0]), l[1]]); });
      g.lineWidth = 2;
      pts.forEach(function (a) { pts.forEach(function (c) { if (c[2] > a[2] && c[2] - a[2] < .3) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); } }); });
      pts.forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 10, 0, 7); g.fill(); });
    }
    if (k === "web") {
      g.lineWidth = 6; var x = cx - w * .27, y = h * .08, ww = w * .54, hh = h * .44;
      g.strokeRect(x, y, ww, hh); g.fillRect(x, y + hh * .2, ww, 5);
      for (i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 18 + i * 18, y + hh * .1, 5, 0, 7); g.fill(); }
      g.fillRect(x + 20, y + hh * .36, ww * .5, 12); g.fillRect(x + 20, y + hh * .52, ww * .72, 7); g.fillRect(x + 20, y + hh * .64, ww * .6, 7); g.fillRect(x + 20, y + hh * .78, ww * .3, 18);
    }
    if (k === "talent") {
      [[cx, h * .2, 1.15], [cx - w * .17, h * .27, .85], [cx + w * .17, h * .27, .85]].forEach(function (p) {
        var r = 20 * p[2]; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill();
        g.beginPath(); g.ellipse(p[0], p[1] + r * 2.7, r * 1.9, r * 1.5, 0, Math.PI, 0); g.fill();
      });
    }
    var wd = S[k].w;
    if (wd) { g.font = "700 " + Math.min(h * .3, w / (wd.length * .62)) + "px " + font; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(wd, cx, h * .95); }
  }
  function targets(k) {
    var w = 420, h = 380, o = document.createElement("canvas"); o.width = w; o.height = h;
    var g = o.getContext("2d"); icon(g, k, w, h);
    var d = g.getImageData(0, 0, w, h).data, pts = [], x, y;
    for (y = 0; y < h; y += 4) for (x = 0; x < w; x += 4) if (d[(y * w + x) * 4 + 3] > 120) pts.push([x / w - .5, y / h - .5]);
    for (var i = pts.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, s = pts[i]; pts[i] = pts[j]; pts[j] = s; }
    return pts;
  }
  /* Where the picture goes: right of the text on wide screens, above it on narrow ones. */
  function place() {
    var hr = hero.getBoundingClientRect(), cr = copy.getBoundingClientRect(), size;
    if (W <= 960) { var top = 96, room = Math.max(160, cr.top - hr.top - top - 12); size = Math.min(W * .9, room); return { cx: W / 2, cy: top + room / 2, sw: size * 1.1, sh: size }; }
    var left = cr.right - hr.left + 30, wide = W - left - 30; size = Math.max(220, Math.min(wide / 1.1, H * .72, 560));
    return { cx: left + wide / 2, cy: H * .52, sw: size * 1.1, sh: size };
  }
  function morph(k) {
    cur = k; var pts = targets(k), a = place(), c = COL[k];
    for (var i = 0; i < N; i++) {
      var p = P[i], t = pts[i % pts.length], extra = i >= pts.length * 1.6, j = extra ? 40 : 3;
      p.tx = a.cx + t[0] * a.sw + (Math.random() - .5) * j; p.ty = a.cy + t[1] * a.sh + (Math.random() - .5) * j;
      p.ta = extra ? .18 : .95; p.c = Math.random() < .1 ? [246, 166, 58] : c;
    }
    if (REDUCE) still();
  }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(3000, Math.max(1300, W * H / 450)));
    if (n !== N) { N = n; P = []; for (var i = 0; i < N; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: 0, ty: 0, a: 0, ta: 1, c: COL.start, cr: 124, cg: 196, cb: 245, r: .7 + Math.random() * 1.3, ph: Math.random() * 6.28 }); }
    morph(cur);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < N; i++) {
      var p = P[i], sp = Math.min(1, (Math.abs(p.vx) + Math.abs(p.vy)) / 6);
      ctx.fillStyle = "rgba(" + (p.cr | 0) + "," + (p.cg | 0) + "," + (p.cb | 0) + "," + (p.a * (.55 + .45 * Math.sin(t * 2 + p.ph)) + sp * .3).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + sp * 1.2, 0, 6.283); ctx.fill();
    }
  }
  function still() { for (var i = 0; i < N; i++) { var p = P[i]; p.x = p.tx; p.y = p.ty; p.a = p.ta; p.cr = p.c[0]; p.cg = p.c[1]; p.cb = p.c[2]; } draw(0.8); }
  function frame(now) {
    var t = now / 1000;
    for (var i = 0; i < N; i++) {
      var p = P[i]; p.vx += (p.tx - p.x) * .012; p.vy += (p.ty - p.y) * .012;
      var ax = p.x - mx, ay = p.y - my, d2 = ax * ax + ay * ay;
      if (d2 < 16900) { var d = Math.sqrt(d2) || 1, f = (130 - d) / 130 * 2.2; p.vx += ax / d * f; p.vy += ay / d * f; }
      if (shock) { var sx = p.x - shock.x, sy = p.y - shock.y, sd = Math.sqrt(sx * sx + sy * sy) || 1, ring = Math.abs(sd - shock.r); if (ring < 40) { var k = (40 - ring) / 40 * shock.p; p.vx += sx / sd * k; p.vy += sy / sd * k; } }
      p.vx *= .86; p.vy *= .86; p.x += p.vx + Math.cos(t * .8 + p.ph) * .12; p.y += p.vy + Math.sin(t * .9 + p.ph) * .12;
      p.a += (p.ta - p.a) * .05; p.cr += (p.c[0] - p.cr) * .05; p.cg += (p.c[1] - p.cg) * .05; p.cb += (p.c[2] - p.cb) * .05;
    }
    if (shock) { shock.r += 14; shock.p *= .94; if (shock.r > Math.max(W, H)) shock = null; }
    draw(t);
    if (visible && !document.hidden) window.requestAnimationFrame(frame); else running = false;
  }
  function run() { if (REDUCE || running) return; running = true; window.requestAnimationFrame(frame); }
  function swap(el, html) {
    if (el.innerHTML === html) return;
    if (REDUCE) { el.innerHTML = html; return; }
    el.classList.add("is-out"); window.setTimeout(function () { el.innerHTML = html; el.classList.remove("is-out"); }, 340);
  }
  function label() { var s = S[cur]; return cur === "talent" && seeker ? [s.c2, s.u2] : [s.c, s.u]; }
  function show(k, byUser) {
    if (byUser) { user = true; window.clearInterval(timer); }
    var same = k === cur; if (!same) morph(k);
    var s = S[k]; swap(eb, s.e); swap(hl, s.h); swap(sb, s.s); cta.textContent = label()[0];
    eb.style.color = k === "start" ? "" : "rgb(" + COL[k].join(",") + ")";
    chips.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-s") === k ? "true" : "false"); });
    if (!same && !REDUCE) window.setTimeout(function () { if (cur === k) morph(k); }, 420); /* re-place once the new text has settled */
  }
  function detect(v) {
    v = v.toLowerCase(); if (v.normalize) v = v.normalize("NFD").replace(/[̀-ͯ]/g, "");
    for (var i = 0; i < KEY.length; i++) if (KEY[i][1].test(v)) { if (KEY[i][0] === "talent") seeker = SEEK.test(v); return KEY[i][0]; }
    return null;
  }
  chips.forEach(function (b) { b.addEventListener("click", function () { seeker = false; show(b.getAttribute("data-s"), true); }); });
  q.addEventListener("input", function () { var k = detect(q.value); if (k) show(k, true); });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var v = q.value.trim(), k = v ? detect(v) : null;
    if (k) show(k, true);
    if (v && !k && window.SiteChat && window.SiteChat.ask) { window.SiteChat.ask(v); return; }
    window.location.href = label()[1];
  });
  hero.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener("pointerleave", function () { mx = my = -9999; });
  hero.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest("button,input,a")) return;
    var r = cv.getBoundingClientRect(); shock = { x: e.clientX - r.left, y: e.clientY - r.top, r: 0, p: 12 };
  });
  var rz; window.addEventListener("resize", function () { window.clearTimeout(rz); rz = window.setTimeout(size, 150); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) run(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) run(); }).observe(hero);
  var ph = S.ph || [], pi = 0;
  if (ph.length) window.setInterval(function () { if (document.activeElement !== q && !q.value) { pi = (pi + 1) % ph.length; q.placeholder = ph[pi]; } }, 2600);
  function start() {
    font = window.getComputedStyle(hl).fontFamily; size();
    if (REDUCE) return;
    run(); var order = ["bi", "ai", "web", "talent"], oi = 0;
    window.setTimeout(function () {
      if (user) return; show(order[oi++]);
      timer = window.setInterval(function () { if (!user && visible && !document.hidden) show(order[oi++ % 4]); }, 4600);
    }, 5200);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
