/* Services gallery: a curved 3D hallway driven by page scroll.
   Pure CSS 3D transforms, no dependencies. List view for reduced motion or on request. */
(function () {
  "use strict";
  var wrap = document.getElementById("gallery");
  if (!wrap) return;
  var L = {}; try { L = JSON.parse(wrap.getAttribute("data-labels") || "{}"); } catch (e) {}
  var track = wrap.querySelector(".g-track"), stage = wrap.querySelector(".g-stage"), scene = wrap.querySelector(".g-scene");
  var wall = wrap.querySelector(".g-wall"), items = Array.prototype.slice.call(wrap.querySelectorAll(".g-item"));
  var floorK = wrap.querySelector(".g-floor-kicker"), floorT = wrap.querySelector(".g-floor-title"), floorB = wrap.querySelector(".g-floor-open");
  var progNum = wrap.querySelector(".g-progress-num"), progBar = wrap.querySelector(".g-progress-bar i");
  var hint = wrap.querySelector(".g-hint");
  var dlg = document.querySelector(".g-detail"), dlgContent = dlg.querySelector(".g-detail-content");
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var N = items.length, ids = items.map(function (li) { return li.getAttribute("data-id"); });
  var serviceIdx = []; ids.forEach(function (id, i) { if (id) serviceIdx.push(i); });

  var cfg, cur = 0, target = 0, raf = 0, mode = "gallery", activeIdx = -1, strips = [];

  function params() {
    var w = stage.clientWidth, h = stage.clientHeight, small = w < 700;
    return small
      ? { P: 620, R: 1500, d: 230, W: 170, H: 227, gap: 230, ahead: 330, yaw: 28, inset: 40, y: -24, wallTop: -900, wallBot: 210, vh: h }
      : { P: 900, R: 2600, d: 430, W: 300, H: 400, gap: 400, ahead: 620, yaw: 30, inset: 70, y: -40, wallTop: -1400, wallBot: 330, vh: h };
  }

  /* ---------- build the wall (static: walking along a circular wall looks the same everywhere) ---------- */
  function buildWall() {
    wall.innerHTML = ""; strips = [];
    var S = 54, a0 = -0.35, a1 = 1.6, da = (a1 - a0) / S, R = cfg.R;
    for (var k = 0; k < S; k++) {
      var a = a0 + da * (k + 0.5), el = document.createElement("i");
      var w = R * da + 2, hgt = cfg.wallBot - cfg.wallTop;
      el.style.width = w.toFixed(1) + "px"; el.style.height = hgt + "px";
      el.style.marginLeft = (-w / 2).toFixed(1) + "px"; el.style.marginTop = (-hgt / 2).toFixed(1) + "px";
      var shade = Math.round(250 - Math.max(0, a) * 16);
      el.style.background = "linear-gradient(180deg,rgb(" + shade + "," + shade + "," + (shade + 3) + ") 0%,rgb(" + (shade - 6) + "," + (shade - 5) + "," + (shade - 2) + ") 100%)";
      wall.appendChild(el); strips.push({ el: el, a: a, y: (cfg.wallTop + cfg.wallBot) / 2 });
    }
  }
  function place(el, a, y, inset) {
    var R = cfg.R, r = R - (inset || 0), x = -(R - cfg.d) + r * Math.cos(a), z = -r * Math.sin(a);
    el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) + "px) rotateY(" + ((a - Math.PI / 2) * 180 / Math.PI).toFixed(2) + "deg)";
    return z;
  }

  function layout() {
    if (mode !== "gallery") return;
    cfg = params();
    stage.style.perspective = cfg.P + "px";
    scene.style.transform = "translateZ(" + cfg.P + "px) rotateY(" + cfg.yaw + "deg)";
    items.forEach(function (li) {
      li.style.width = cfg.W + "px"; li.style.marginLeft = (-cfg.W / 2) + "px"; li.style.marginTop = (-cfg.H / 2) + "px";
      li.querySelector(".g-frame").style.height = cfg.H + "px";
    });
    buildWall();
    strips.forEach(function (s) { place(s.el, s.a, s.y); });
    // track length: one "step" of scroll per panel
    var step = Math.max(280, window.innerHeight * 0.55);
    track.style.height = (stage.offsetHeight + step * (N - 1)) + "px";
    onScroll(); cur = target; render();
  }

  function onScroll() {
    if (mode !== "gallery") return;
    var r = track.getBoundingClientRect(), span = track.offsetHeight - stage.offsetHeight;
    var f = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    target = f * (N - 1);
    if (hint) hint.classList.toggle("is-off", f > 0.02);
    if (!raf) raf = window.requestAnimationFrame(tick);
  }
  function tick() {
    raf = 0;
    var diff = target - cur;
    cur = REDUCE || Math.abs(diff) < 0.001 ? target : cur + diff * 0.14;
    render();
    if (cur !== target) raf = window.requestAnimationFrame(tick);
  }

  function render() {
    for (var i = 0; i < N; i++) {
      var u = (i - cur) * cfg.gap + cfg.ahead, a = u / cfg.R, li = items[i];
      if (a < -0.22 || a > 1.5) { li.style.visibility = "hidden"; continue; }
      li.style.visibility = "visible";
      var z = place(li, a, cfg.y, cfg.inset);
      var op = Math.min(1, (a + 0.22) / 0.14) * Math.min(1, (1.5 - a) / 0.3);
      li.style.opacity = op.toFixed(3);
      li.style.zIndex = String(1000 - Math.round(-z));
    }
    var idx = Math.round(cur);
    if (idx !== activeIdx) setActive(idx);
    if (progBar) progBar.style.transform = "scaleX(" + (N > 1 ? cur / (N - 1) : 0).toFixed(3) + ")";
  }

  function setActive(idx) {
    activeIdx = idx;
    items.forEach(function (li, i) { li.classList.toggle("is-active", i === idx); });
    var li = items[idx], id = ids[idx];
    if (id) {
      var n = serviceIdx.indexOf(idx) + 1;
      floorK.textContent = (L.viewing || "") + " · " + pad(n) + " / " + pad(serviceIdx.length);
      floorT.textContent = li.querySelector(".g-cap").lastChild.textContent;
      floorB.textContent = (L.enter || "Open") + " →"; floorB.hidden = false; floorB.onclick = function () { openDetail(id); };
    } else if (li.classList.contains("g-item--outro")) {
      floorK.textContent = L.end || ""; floorT.textContent = li.querySelector(".g-frame strong").textContent;
      floorB.textContent = (L.contact || "") + " →"; floorB.hidden = false;
      floorB.onclick = function () { window.location.href = li.querySelector(".g-frame").href; };
    } else {
      floorK.textContent = "↓"; floorT.textContent = L.start || ""; floorB.hidden = true;
    }
    progNum.textContent = id ? pad(serviceIdx.indexOf(idx) + 1) + " / " + pad(serviceIdx.length) : "";
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function scrollToIndex(i, smooth) {
    var span = track.offsetHeight - stage.offsetHeight, top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + span * (i / (N - 1)) + 1, behavior: smooth && !REDUCE ? "smooth" : "auto" });
  }

  /* ---------- view toggle ---------- */
  function setMode(m, remember) {
    mode = m;
    wrap.classList.toggle("is-list", m === "list");
    wrap.classList.toggle("is-gallery", m === "gallery");
    wrap.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === m)); });
    if (m === "list") {
      track.style.height = ""; stage.style.perspective = ""; scene.style.transform = ""; wall.innerHTML = "";
      items.forEach(function (li) { li.style.cssText = ""; li.querySelector(".g-frame").style.height = ""; });
    } else { layout(); }
    if (remember) { try { sessionStorage.setItem("eti-gallery-view", m); } catch (e) {} }
  }
  wrap.querySelectorAll("[data-view]").forEach(function (b) { b.addEventListener("click", function () { setMode(b.getAttribute("data-view"), true); }); });

  /* ---------- detail dialog ---------- */
  var openId = null, lastFocus = null;
  function openDetail(id) {
    var tpl = document.getElementById("g-detail-" + id); if (!tpl) return;
    if (!openId) lastFocus = document.activeElement;
    openId = id;
    dlgContent.innerHTML = ""; dlgContent.appendChild(tpl.content.cloneNode(true));
    dlg.hidden = false; document.body.classList.add("g-modal-open");
    dlg.querySelector(".g-detail-panel").scrollTop = 0;
    dlg.querySelector('[data-act="close"]').focus();
    if (mode === "gallery") { var i = ids.indexOf(id); if (i >= 0) scrollToIndex(i, false); }
  }
  function closeDetail() {
    dlg.hidden = true; document.body.classList.remove("g-modal-open"); openId = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function step(d) {
    var list = serviceIdx.map(function (i) { return ids[i]; }), k = list.indexOf(openId);
    openDetail(list[(k + d + list.length) % list.length]);
  }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) return closeDetail();
    var b = e.target.closest("[data-act]"); if (!b) return;
    var a = b.getAttribute("data-act");
    if (a === "close") closeDetail(); else if (a === "prev") step(-1); else if (a === "next") step(1);
  });
  document.addEventListener("keydown", function (e) {
    if (!dlg.hidden) {
      if (e.key === "Escape") closeDetail();
      else if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {   // keep focus inside the dialog
        var f = dlg.querySelectorAll("a[href],button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (mode !== "gallery" || /input|textarea|select/i.test((e.target.tagName || ""))) return;
    if (document.body.classList.contains("chat-open")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); scrollToIndex(Math.min(N - 1, Math.round(target) + 1), true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); scrollToIndex(Math.max(0, Math.round(target) - 1), true); }
  });
  wrap.addEventListener("click", function (e) {
    var a = e.target.closest("[data-open]"); if (!a) return;
    e.preventDefault(); openDetail(a.getAttribute("data-open"));
  });
  // a panel reached with Tab is walked to
  items.forEach(function (li, i) {
    var f = li.querySelector(".g-frame"); if (!f) return;
    f.addEventListener("focus", function () { if (mode === "gallery" && Math.abs(target - i) > 0.5) scrollToIndex(i, true); });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (mode === "gallery") layout(); }, 120); });

  var saved = null; try { saved = sessionStorage.getItem("eti-gallery-view"); } catch (e) {}
  setMode(saved || (REDUCE ? "list" : "gallery"), false);
  if (window.location.hash) { var h = window.location.hash.slice(1); if (ids.indexOf(h) >= 0) openDetail(h); }
})();
