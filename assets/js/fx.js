/* Site visual effects: animated hero scene ("video") and banner network.
   Pure canvas, no dependencies. Pauses when off-screen; static frame if the
   visitor prefers reduced motion. */
(function () {
  "use strict";

  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }

  /* Seeded random so the scene looks the same on every visit */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

  function stage(canvas, frame, resized) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var S = { ctx: ctx, w: 0, h: 0 };
    var visible = true, running = false, t0 = null, last = 0;

    function size() {
      var r = canvas.getBoundingClientRect();
      S.w = r.width; S.h = r.height;
      canvas.width = Math.max(1, Math.round(S.w * dpr));
      canvas.height = Math.max(1, Math.round(S.h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (resized) resized(S);
      if (REDUCE || !running) frame(S, last, 0);
    }
    function loop(now) {
      if (!running) return;
      if (t0 === null) t0 = now - last * 1000;
      var t = (now - t0) / 1000, dt = Math.min(0.05, t - last);
      last = t;
      frame(S, t, dt);
      window.requestAnimationFrame(loop);
    }
    function update() {
      var should = visible && !document.hidden && !REDUCE;
      if (should && !running) { running = true; t0 = null; window.requestAnimationFrame(loop); }
      else if (!should) { running = false; }
    }
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; update(); }).observe(canvas);
    }
    size(); update();
  }

  /* ======================================================================
     HERO — a point cloud that morphs through four scenes, like a short film:
     connected globe → neural network → 3D bar chart → data wave
     ====================================================================== */
  function hero(canvas) {
    var rnd = rng(20140);
    var small = window.innerWidth < 700;
    var N = small ? 260 : 440;
    var HOLD = 6.2, MORPH = 1.7;           // seconds per scene / per transition
    var captions = [];
    try { captions = JSON.parse(canvas.getAttribute("data-captions") || "[]"); } catch (e) {}
    var hud = document.querySelector(".hero-hud");
    var hudIdx = hud && hud.querySelector(".hud-idx"), hudLabel = hud && hud.querySelector(".hud-label"), hudBar = hud && hud.querySelector(".hud-bar i");

    /* ---- per-point constants ---- */
    var P = [];
    for (var i = 0; i < N; i++) {
      var c = rnd();
      P.push({
        delay: rnd() * 0.4, size: 0.9 + rnd() * 1.3, tw: rnd() * TAU,
        col: c < 0.13 ? [251, 209, 71] : c < 0.5 ? [95, 195, 242] : [70, 150, 215],
        r1: rnd(), r2: rnd(), r3: rnd(),
        x: 0, y: 0, z: 0, sx: 0, sy: 0, s: 0
      });
    }

    /* ---- neural network layout ---- */
    var LAYERS = [4, 6, 6, 4, 2], neurons = [], edges = [];
    LAYERS.forEach(function (n, li) {
      for (var k = 0; k < n; k++) neurons.push({ l: li, x: -1.05 + li * 0.525, y: (k - (n - 1) / 2) * 0.33, z: ((k + li) % 2 ? 0.12 : -0.12) });
    });
    neurons.forEach(function (a, ai) { neurons.forEach(function (b, bi) { if (b.l === a.l + 1) edges.push([ai, bi]); }); });
    var pulses = [];
    for (var q = 0; q < 16; q++) pulses.push({ e: Math.floor(rnd() * edges.length), k: rnd(), v: 0.35 + rnd() * 0.5 });

    /* ---- bar chart layout ---- */
    var BARS = [0.5, 0.78, 0.62, 1.02, 0.9, 1.34, 1.7], barSum = BARS.reduce(function (a, b) { return a + b; }, 0);
    var barOf = [];
    (function () { var acc = 0, b = 0; for (var i = 0; i < N; i++) { while (b < BARS.length - 1 && i / N >= (acc + BARS[b]) / barSum) { acc += BARS[b]; b++; } barOf.push(b); } })();

    /* ---- shapes: write target position of point i into o ---- */
    var GA = Math.PI * (3 - Math.sqrt(5));
    var shapes = [
      function globe(i, p, t, o) {
        var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * GA + t * 0.25;
        o.x = Math.cos(a) * r; o.y = y; o.z = Math.sin(a) * r;
      },
      function neural(i, p, t, o) {
        var n = neurons[i % neurons.length], a = p.r1 * TAU, b = Math.acos(2 * p.r2 - 1), r = 0.06 * Math.cbrt(p.r3);
        o.x = n.x + r * Math.sin(b) * Math.cos(a); o.y = n.y + r * Math.sin(b) * Math.sin(a); o.z = n.z + r * Math.cos(b);
      },
      function bars(i, p, t, o) {
        var b = barOf[i], h = BARS[b] * (0.94 + 0.06 * Math.sin(t * 1.4 + b));
        o.x = -0.93 + b * 0.31 + (p.r1 - 0.5) * 0.15; o.z = (p.r2 - 0.5) * 0.15; o.y = 0.85 - p.r3 * h;
      },
      function wave(i, p, t, o) {
        var cols = 22, gx = i % cols, gz = Math.floor(i / cols), rows = Math.ceil(N / cols);
        o.x = (gx / (cols - 1)) * 2.1 - 1.05; o.z = (gz / (rows - 1)) * 1.7 - 0.85;
        o.y = 0.15 + 0.26 * Math.sin(o.x * 2.6 + t * 1.5) * Math.cos(o.z * 2.2 + t * 0.9);
      }
    ];
    var LINK = [0.25, 0.11, 0.2, 0.17];   // link distance per scene
    var A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 };

    /* ---- drifting background particles ---- */
    var dust = [];
    for (var d = 0; d < 70; d++) dust.push({ x: rnd(), y: rnd(), v: 0.004 + rnd() * 0.012, s: 0.5 + rnd() * 1.2, a: 0.15 + rnd() * 0.35 });

    var cx = 0, cy = 0, R = 0, lastScene = -1;
    function layout(S) {
      if (S.w >= 980) { cx = S.w * 0.73; cy = S.h * 0.44; R = Math.min(S.h * 0.27, S.w * 0.2, 260); }
      else { R = Math.min(135, S.w * 0.34); cx = S.w * 0.5; cy = S.h - R * 1.75 - 50; }
      if (hud) { hud.style.left = cx + "px"; hud.style.top = (cy + R * (S.w >= 980 ? 1.2 : 1.22)) + "px"; }
    }

    function proj(x, y, z, ry, rx, o) {
      var cyy = Math.cos(ry), syy = Math.sin(ry), cxx = Math.cos(rx), sxx = Math.sin(rx);
      var x1 = x * cyy + z * syy, z1 = -x * syy + z * cyy;
      var y1 = y * cxx - z1 * sxx, z2 = y * sxx + z1 * cxx;
      var s = 3.4 / (3.4 + z2);
      o.x = x1; o.y = y1; o.z = z2; o.s = s; o.sx = cx + x1 * R * s; o.sy = cy + y1 * R * s;
    }

    var np = neurons.map(function () { return { x: 0, y: 0, z: 0, s: 0, sx: 0, sy: 0 }; });

    var mx = 0, my = 0, tx = 0, ty = 0;   // pointer parallax
    window.addEventListener("pointermove", function (e) { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; }, { passive: true });

    function frame(S, t, dt) {
      var ctx = S.ctx, w = S.w, h = S.h;
      ctx.clearRect(0, 0, w, h);

      var total = shapes.length, cyc = t / HOLD, cur = Math.floor(cyc) % total, nxt = (cur + 1) % total;
      var local = (cyc - Math.floor(cyc)) * HOLD, m = clamp((local - (HOLD - MORPH)) / MORPH, 0, 1);
      var shown = m > 0.5 ? nxt : cur;
      if (hud && shown !== lastScene) {
        lastScene = shown;
        hudIdx.textContent = "0" + (shown + 1) + " / 0" + total;
        hudLabel.textContent = captions[shown] || "";
        hud.classList.remove("is-in"); void hud.offsetWidth; hud.classList.add("is-in");
      }
      if (hudBar) hudBar.style.transform = "scaleX(" + (m > 0.5 ? 0 : local / (HOLD - MORPH / 2)).toFixed(3) + ")";

      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      var ry = 0.38 * Math.sin(t * 0.33) - 0.3 + mx * 0.7, rx = 0.2 + 0.08 * Math.sin(t * 0.21) + my * 0.4;
      var linkD = LINK[cur] + (LINK[nxt] - LINK[cur]) * ease(m);
      var wN = cur === 1 ? 1 - ease(m) : nxt === 1 ? ease(m) : 0;   // neural-scene weight

      /* glow behind the object */
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
      g.addColorStop(0, "rgba(58,134,196,.30)"); g.addColorStop(0.55, "rgba(38,80,138,.10)"); g.addColorStop(1, "rgba(38,80,138,0)");
      ctx.fillStyle = g; ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);

      ctx.globalCompositeOperation = "lighter";

      /* dust */
      for (var d = 0; d < dust.length; d++) {
        var u = dust[d]; u.y -= u.v * dt; if (u.y < -0.02) { u.y = 1.02; }
        ctx.fillStyle = "rgba(160,205,240," + u.a + ")";
        ctx.fillRect(u.x * w, u.y * h, u.s, u.s);
      }

      /* orbit rings */
      ctx.lineWidth = 1;
      for (var o = 0; o < 2; o++) {
        var rr = R * (1.32 + o * 0.2), tilt = 0.32 + o * 0.1, rot = (o ? -0.5 : 0.45);
        ctx.strokeStyle = "rgba(120,180,235,.16)";
        ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * tilt, rot, 0, TAU); ctx.stroke();
        var an = t * (o ? -0.5 : 0.7) + o * 2, ex = Math.cos(an) * rr, ey = Math.sin(an) * rr * tilt;
        var px = cx + ex * Math.cos(rot) - ey * Math.sin(rot), py = cy + ex * Math.sin(rot) + ey * Math.cos(rot);
        ctx.fillStyle = o ? "rgba(95,195,242,.9)" : "rgba(251,209,71,.95)";
        ctx.beginPath(); ctx.arc(px, py, 2.6, 0, TAU); ctx.fill();
        ctx.fillStyle = o ? "rgba(95,195,242,.18)" : "rgba(251,209,71,.2)";
        ctx.beginPath(); ctx.arc(px, py, 8, 0, TAU); ctx.fill();
      }

      /* points */
      for (var i = 0; i < N; i++) {
        var p = P[i], k = ease(clamp((m - p.delay) / 0.6, 0, 1));
        shapes[cur](i, p, t, A);
        if (k > 0) { shapes[nxt](i, p, t, B); A.x += (B.x - A.x) * k; A.y += (B.y - A.y) * k; A.z += (B.z - A.z) * k; }
        proj(A.x, A.y, A.z, ry, rx, p);
      }

      /* links between near points */
      var d2max = linkD * linkD;
      for (var a = 0; a < N; a++) {
        var pa = P[a];
        for (var b = a + 1; b < N; b++) {
          var pb = P[b], dx = pa.x - pb.x; if (dx > linkD || dx < -linkD) continue;
          var dy = pa.y - pb.y; if (dy > linkD || dy < -linkD) continue;
          var dz = pa.z - pb.z, dd = dx * dx + dy * dy + dz * dz; if (dd > d2max) continue;
          var al = (1 - dd / d2max) * 0.34 * clamp(1.15 - (pa.z + pb.z) * 0.35, 0.25, 1.4);
          ctx.strokeStyle = "rgba(110,185,240," + al.toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy); ctx.stroke();
        }
      }

      /* neural connections + travelling signals */
      if (wN > 0.02) {
        for (var n = 0; n < neurons.length; n++) proj(neurons[n].x, neurons[n].y, neurons[n].z, ry, rx, np[n]);
        ctx.strokeStyle = "rgba(120,190,245," + (0.3 * wN).toFixed(3) + ")";
        ctx.beginPath();
        for (var e = 0; e < edges.length; e++) { var n1 = np[edges[e][0]], n2 = np[edges[e][1]]; ctx.moveTo(n1.sx, n1.sy); ctx.lineTo(n2.sx, n2.sy); }
        ctx.stroke();
        for (var c2 = 0; c2 < np.length; c2++) {
          ctx.fillStyle = "rgba(95,195,242," + (0.22 * wN).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(np[c2].sx, np[c2].sy, R * 0.075 * np[c2].s, 0, TAU); ctx.fill();
        }
        for (var s = 0; s < pulses.length; s++) {
          var pu = pulses[s]; pu.k += pu.v * dt;
          if (pu.k >= 1) { var to = edges[pu.e][1], nextE = []; for (var z = 0; z < edges.length; z++) if (edges[z][0] === to) nextE.push(z);
            pu.e = nextE.length ? nextE[Math.floor(Math.random() * nextE.length)] : Math.floor(Math.random() * LAYERS[0] * LAYERS[1]); pu.k = 0; }
          var f = np[edges[pu.e][0]], g2 = np[edges[pu.e][1]], qx = f.sx + (g2.sx - f.sx) * pu.k, qy = f.sy + (g2.sy - f.sy) * pu.k;
          ctx.fillStyle = "rgba(251,209,71," + (0.95 * wN).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(qx, qy, 2.2, 0, TAU); ctx.fill();
          ctx.fillStyle = "rgba(246,166,58," + (0.22 * wN).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(qx, qy, 7, 0, TAU); ctx.fill();
        }
      }

      /* point sprites */
      for (var j = 0; j < N; j++) {
        var pt = P[j], depth = clamp(1.1 - pt.z * 0.45, 0.3, 1.5), tw = 0.75 + 0.25 * Math.sin(t * 2.2 + pt.tw);
        var rad = pt.size * pt.s * (small ? 0.9 : 1.15), al2 = clamp(0.8 * depth * tw, 0, 1), c = pt.col;
        ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al2.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(pt.sx, pt.sy, rad, 0, TAU); ctx.fill();
        if (c[0] > 200) { ctx.fillStyle = "rgba(251,209,71," + (0.13 * depth).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(pt.sx, pt.sy, rad * 4, 0, TAU); ctx.fill(); }
      }
      ctx.globalCompositeOperation = "source-over";
    }

    stage(canvas, frame, layout);
  }

  /* ======================================================================
     BANNER — quiet drifting network for inner pages
     ====================================================================== */
  function net(canvas) {
    var rnd = rng(77), pts = [];
    for (var i = 0; i < 54; i++) pts.push({ x: rnd(), y: rnd(), vx: (rnd() - 0.5) * 0.012, vy: (rnd() - 0.5) * 0.012, g: rnd() < 0.15 });
    stage(canvas, function (S, t, dt) {
      var ctx = S.ctx, w = S.w, h = S.h, L = Math.min(150, w * 0.16);
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < 0 || p.y > 1) p.vy *= -1;
        p.sx = p.x * w; p.sy = p.y * h;
      }
      ctx.lineWidth = 1;
      for (var a = 0; a < pts.length; a++) for (var b = a + 1; b < pts.length; b++) {
        var dx = pts[a].sx - pts[b].sx, dy = pts[a].sy - pts[b].sy, d = Math.sqrt(dx * dx + dy * dy);
        if (d < L) { ctx.strokeStyle = "rgba(120,185,240," + ((1 - d / L) * 0.35).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(pts[a].sx, pts[a].sy); ctx.lineTo(pts[b].sx, pts[b].sy); ctx.stroke(); }
      }
      for (var j = 0; j < pts.length; j++) {
        var q = pts[j];
        ctx.fillStyle = q.g ? "rgba(251,209,71,.9)" : "rgba(120,195,245,.8)";
        ctx.beginPath(); ctx.arc(q.sx, q.sy, q.g ? 2.4 : 1.8, 0, TAU); ctx.fill();
      }
    });
  }

  var h = document.querySelector("canvas[data-fx='hero']"); if (h) hero(h);
  Array.prototype.forEach.call(document.querySelectorAll("canvas[data-fx='net']"), net);

  /* ---------- scroll progress bar ---------- */
  var bar = document.createElement("div"); bar.className = "scroll-progress"; document.body.appendChild(bar);
  function prog() { var d = document.documentElement, max = d.scrollHeight - window.innerHeight; bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")"; }
  window.addEventListener("scroll", prog, { passive: true }); window.addEventListener("resize", prog); prog();

  /* ---------- spotlight that follows the pointer on glass cards ---------- */
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".section--dark .card");
    if (!c) return; var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });
})();
