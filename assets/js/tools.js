/* ExpertiseTI — free tools and live demos. Demos use invented businesses and prices; nothing is sent. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var boot = function (name, fn) { each('[data-tool="' + name + '"]', function (root) {
    var fr = root.getAttribute("data-lang") === "fr", j = root.querySelector("script.tl-t"), t = j ? JSON.parse(j.textContent) : {};
    var $ = function (s) { return root.querySelector(s); }, val = function (n) { var e = root.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ""; };
    var money = function (v, step) { step = step || 1; var n = String(Math.round(v / step) * step).replace(/\B(?=(\d{3})+(?!\d))/g, fr ? " " : ","); return fr ? n + " $" : "$" + n; };
    fn(root, t, fr, $, val, money);
  }); };
  var prefill = function (target, text) { try { sessionStorage.setItem("eti-prefill", JSON.stringify({ target: target, text: text })); } catch (e) {} };
  var ring = function (score, label) { var c = 2 * Math.PI * 46, col = score >= 90 ? "#4fd1a5" : score >= 50 ? "#f6a63a" : "#ff7a7a";
    return '<div class="ck-ring"><svg viewBox="0 0 112 112" role="img" aria-label="' + esc(label) + " " + score + ' / 100"><circle class="bg" cx="56" cy="56" r="46"/><circle class="fg" cx="56" cy="56" r="46" stroke="' + col + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + c + '" data-to="' + (c * (1 - score / 100)) + '"/><text x="56" y="56">' + score + "</text></svg><span>" + esc(label) + "</span></div>"; };
  var animate = function (root) { setTimeout(function () { Array.prototype.forEach.call(root.querySelectorAll(".fg[data-to]"), function (c) { c.style.strokeDashoffset = c.getAttribute("data-to"); }); }, 60); };

  /* ---------- 1. free website check-up (Google PageSpeed Insights) ---------- */
  boot("checkup", function (root, t, fr, $) {
    var out = $("#ck-out"), form = $(".ck-form"), input = $("#ck-url");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var u = input.value.trim(); if (!u) return; if (!/^https?:\/\//i.test(u)) u = "https://" + u;
      try { var host = new URL(u).hostname; if (host.indexOf(".") < 1) throw 0; } catch (x) { out.innerHTML = '<div class="tl-msg err">' + esc(t.bad) + "</div>"; return; }
      out.innerHTML = '<div class="ck-spin" role="status" aria-label="' + esc(t.wait) + '"></div><p class="tl-note" style="text-align:center">' + esc(t.wait) + "</p>";
      var api = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices&locale=" + (fr ? "fr" : "en") + "&url=" + encodeURIComponent(u) + (CFG.pagespeedKey ? "&key=" + encodeURIComponent(CFG.pagespeedKey) : "");
      fetch(api).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); }).then(function (res) {
        var lr = res.d && res.d.lighthouseResult; if (!res.ok || !lr) throw 0;
        var cat = lr.categories, au = lr.audits, sc = function (k) { return cat[k] && cat[k].score != null ? Math.round(cat[k].score * 100) : 0; };
        var S = [["performance", t.c1], ["seo", t.c2], ["accessibility", t.c3], ["best-practices", t.c4]].map(function (x) { return [sc(x[0]), x[1]]; });
        var dot = function (a, good, bad) { var ok = a && a.score >= 0.9; return '<li><span class="ck-dot ' + (ok ? "ok" : "bad") + '"></span><span>' + esc(ok ? good : bad) + "</span></li>"; };
        var lcp = au["largest-contentful-paint"], lv = lcp ? lcp.numericValue / 1000 : 0;
        var checks = '<li><span class="ck-dot ' + (lv <= 2.5 ? "ok" : lv <= 4 ? "mid" : "bad") + '"></span><span>' + esc(t.lcp.replace("{s}", (fr ? lv.toFixed(1).replace(".", ",") : lv.toFixed(1)))) + "</span></li>" +
          dot(au.viewport, t.vpOk, t.vpNo) + dot(au["document-title"], t.tiOk, t.tiNo) + dot(au["meta-description"], t.mdOk, t.mdNo);
        var opp = Object.keys(au).map(function (k) { return au[k]; }).filter(function (a) { return a.details && a.details.type === "opportunity" && a.score != null && a.score < 0.9; })
          .sort(function (a, b) { return (b.details.overallSavingsMs || 0) - (a.details.overallSavingsMs || 0); }).slice(0, 3);
        var avg = Math.round((S[0][0] + S[1][0] + S[2][0] + S[3][0]) / 4);
        out.innerHTML = '<div class="card tl-panel"><h3>' + esc(t.res) + " " + esc(new URL(u).hostname) + '</h3><p class="tl-sub">' + esc(t.mob) + '</p><div class="ck-rings">' + S.map(function (x) { return ring(x[0], x[1]); }).join("") + '</div><ul class="ck-list">' + checks + "</ul>" +
          (opp.length ? '<h3 style="margin-top:26px">' + esc(t.top) + '</h3><ul class="ck-list">' + opp.map(function (a) { return '<li><span class="ck-dot mid"></span><span>' + esc(a.title) + "</span></li>"; }).join("") + "</ul>" : "") +
          '<div class="tl-msg" style="margin-top:24px"><b>' + esc(avg >= 90 ? t.good : t.fix) + "</b><br>" + esc(avg >= 90 ? t.goodP : t.fixP) + '<p style="margin:14px 0 0"><a class="btn btn--primary" id="ck-go" href="' + t.href + '">' + esc(t.cta) + "</a></p></div></div>";
        animate(out);
        $("#ck-go").addEventListener("click", function () { prefill("wd-notes", t.pre.replace("{u}", u).replace("{s}", S.map(function (x) { return x[1] + " " + x[0]; }).join(", "))); });
      }).catch(function () { out.innerHTML = '<div class="tl-msg err"><b>' + esc(t.errT) + "</b><br>" + esc(t.errP) + ' <a href="' + t.contact + '">' + esc(t.errL) + "</a></div>"; });
    });
  });

  /* ---------- 2. instant site preview ---------- */
  boot("preview", function (root, t, fr, $, val) {
    var pv = $(".pv"), PAL = { blue: ["#1f5fbf", "#0f2d5e", "#f6a63a"], green: ["#1f8a5b", "#0c3b29", "#f2c14e"], red: ["#c0392b", "#4a1410", "#f5b041"], purple: ["#6c3fc4", "#2a1458", "#4fd1a5"], dark: ["#2b3447", "#0d1220", "#ff8a3d"] };
    function run() {
      var name = $("#pv-name").value.trim() || t.def, ind = t.ind[$("#pv-ind").value], p = PAL[val("pal")];
      pv.style.setProperty("--p", p[0]); pv.style.setProperty("--d", p[1]); pv.style.setProperty("--a", p[2]);
      pv.className = "pv " + val("sty"); $(".pv-frame").classList.toggle("phone", val("dev") === "phone");
      $(".pv-logo").textContent = name.charAt(0).toUpperCase(); $(".pv-hd b").textContent = name; $(".pv-bar b").textContent = "www." + name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "").slice(0, 22) + ".ca";
      $(".pv-hero .pv-h").textContent = ind.h; $(".pv-hero p").textContent = ind.p; each(".pv-btn", function (b) { b.textContent = ind.c; });
      Array.prototype.forEach.call(root.querySelectorAll(".pv-sv div"), function (d, i) { d.querySelector("b").textContent = ind.s[i][0]; d.querySelector("span").textContent = ind.s[i][1]; });
      $(".pv-ft span").textContent = "© " + name;
    }
    root.addEventListener("input", run); run();
    $("#pv-go").addEventListener("click", function () { var s = $("#pv-ind"); prefill("wd-notes", t.pre.replace("{n}", $("#pv-name").value.trim() || "—").replace("{i}", s.options[s.selectedIndex].text).replace("{c}", val("pal")).replace("{s}", val("sty"))); });
  });

  /* ---------- 3. configurator (garden shed) ---------- */
  boot("config", function (root, t, fr, $, val, money) {
    var SIZE = { s: [8, 10, 3400], m: [10, 12, 4600], l: [12, 16, 6900] }, MAT = { vinyl: 1, wood: 1.18, metal: 0.92 }, OPT = { win: 260, door: 420, shelf: 180 };
    function run() {
      var sz = SIZE[val("size")], k = MAT[val("mat")], extra = 0, col = val("col");
      ["win", "door", "shelf"].forEach(function (o) { if ($("#cf-" + o).checked) extra += OPT[o]; });
      var base = sz[2] * k + extra; $("#cf-price").textContent = money(base * 0.94, 50) + (fr ? " à " : " – ") + money(base * 1.08, 50);
      var w = { s: 150, m: 190, l: 240 }[val("size")], x = 180 - w / 2, sv = $(".cf-shed");
      sv.querySelector(".body").setAttribute("x", x); sv.querySelector(".body").setAttribute("width", w); sv.querySelector(".body").setAttribute("fill", col);
      sv.querySelector(".roof").setAttribute("d", "M" + (x - 14) + " 92 L180 44 L" + (x + w + 14) + " 92 Z");
      sv.querySelector(".lines").setAttribute("opacity", val("mat") === "metal" ? ".0" : val("mat") === "wood" ? ".35" : ".16");
      sv.querySelector(".vl").setAttribute("opacity", val("mat") === "metal" ? ".3" : "0");
      var dw = $("#cf-door").checked ? 64 : 36; sv.querySelector(".door").setAttribute("x", 180 - dw / 2); sv.querySelector(".door").setAttribute("width", dw); sv.querySelector(".dsplit").setAttribute("opacity", $("#cf-door").checked ? "1" : "0");
      sv.querySelector(".win").setAttribute("opacity", $("#cf-win").checked ? "1" : "0"); sv.querySelector(".win").setAttribute("x", x + 14);
      $("#cf-sum").textContent = sz[0] + " × " + sz[1] + (fr ? " pi" : " ft");
    }
    root.addEventListener("input", run); run();
  });

  /* ---------- 4. online booking with alerts ---------- */
  boot("booking", function (root, t, fr, $, val) {
    var days = $(".bk-days"), slots = $(".bk-slots"), d = new Date(), list = [], H = ["9:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
    while (list.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) list.push(new Date(d)); }
    days.innerHTML = list.map(function (x, i) { return '<label><input type="radio" name="day" value="' + i + '"' + (i ? "" : " checked") + ">" + t.wd[x.getDay()] + "<small>" + x.getDate() + "</small></label>"; }).join("");
    function draw() { var di = +val("day"); slots.innerHTML = H.map(function (h, i) { var taken = (i * 7 + di * 3) % 5 < 2; return '<label><input type="radio" name="slot" value="' + h + '"' + (taken ? " disabled" : "") + ">" + (fr ? h.replace(":", " h ") : h) + "</label>"; }).join(""); $("#bk-out").hidden = true; }
    days.addEventListener("change", draw); draw();
    $("#bk-go").addEventListener("click", function () {
      var o = $("#bk-out"), s = val("slot"), nm = $("#bk-name").value.trim();
      if (!s || !nm) { o.hidden = false; o.innerHTML = '<div class="tl-msg err">' + esc(t.need) + "</div>"; return; }
      var day = list[+val("day")], when = t.wdl[day.getDay()] + " " + day.getDate() + " " + t.mo[day.getMonth()] + (fr ? " à " : " at ") + (fr ? s.replace(":", " h ") : s), svc = $("#bk-svc").options[$("#bk-svc").selectedIndex].text;
      o.hidden = false; o.innerHTML = '<div class="tl-msg"><b>' + esc(t.ok) + '</b></div><div class="bk-phones" style="margin-top:14px"><div class="bk-phone"><small>' + esc(t.owner) + '</small><div class="bk-bub">' + esc(t.oMsg.replace("{n}", nm).replace("{s}", svc).replace("{w}", when)) + '</div></div><div class="bk-phone"><small>' + esc(t.client) + '</small><div class="bk-bub" style="animation-delay:.5s">' + esc(t.cMsg.replace("{n}", nm.split(" ")[0]).replace("{s}", svc).replace("{w}", when)) + "</div></div></div>";
      var el = root.querySelector('input[name="slot"]:checked'); if (el) { el.checked = false; el.disabled = true; }
    });
  });

  /* ---------- 5. smart request form ---------- */
  boot("smartform", function (root, t, fr, $, val) {
    var files = $("#sf-files"), thumbs = $(".sf-thumbs"), n = 0;
    files.addEventListener("change", function () { thumbs.innerHTML = ""; n = 0; Array.prototype.slice.call(files.files, 0, 4).forEach(function (f) { if (!/^image\//.test(f.type)) return; n++; var im = new Image(); im.alt = f.name; im.src = URL.createObjectURL(f); thumbs.appendChild(im); }); });
    $("#sf-go").addEventListener("click", function () {
      var u = val("urg") || "c", nm = $("#sf-name").value.trim() || t.you, ty = $("#sf-type").options[$("#sf-type").selectedIndex].text, m = $("#sf-meas").value.trim();
      var rows = t.sample.concat([[u, nm, ty + (m ? " · " + m : "") + (n ? " · " + n + " " + t.ph : ""), 1]]), order = { a: 0, b: 1, c: 2 }, col = { a: "#ff7a7a", b: "#f6a63a", c: "#7cc4f5" };
      rows.sort(function (x, y) { return order[x[0]] - order[y[0]]; });
      var o = $("#sf-out"); o.hidden = false;
      o.innerHTML = '<p class="tl-sub" style="margin-top:0"><b style="color:#fff">' + esc(t.inbox) + '</b></p><div class="sf-inbox">' + rows.map(function (r) { return '<div class="sf-item' + (r[3] ? " me" : "") + '"><span class="sf-tag" style="background:' + col[r[0]] + '">' + esc(t.urg[r[0]]) + "</span><span><b>" + esc(r[1]) + "</b>" + esc(r[2]) + "</span><span>" + (r[3] ? esc(t.now) : "") + "</span></div>"; }).join("") + "</div>";
    });
  });

  /* ---------- 6. guided diagnostic ---------- */
  boot("diag", function (root, t, fr, $) {
    var box = $("#dg-box"), path = [];
    function show(id) {
      var node = t.tree[id], depth = path.length;
      if (node.r) { box.innerHTML = '<div class="dg-prog"><i style="width:100%"></i></div><div class="dg-step"><div class="dg-res"><b>' + esc(node.r) + "</b>" + esc(node.d) + '</div><div class="tl-msg">' + esc(t.next) + ' <b>' + esc(node.a) + '</b></div><p style="margin:18px 0 0"><button type="button" class="btn btn--outline" id="dg-re">' + esc(t.again) + "</button></p></div>"; $("#dg-re").addEventListener("click", function () { path = []; show("start"); }); return; }
      box.innerHTML = '<div class="dg-prog"><i style="width:' + (depth * 40 + 10) + '%"></i></div><fieldset class="tl-q dg-step"><legend>' + esc(node.q) + '</legend><div class="tl-opts c1">' + node.o.map(function (o, i) { return '<label><input type="radio" name="dg" value="' + i + '">' + esc(o[0]) + "</label>"; }).join("") + "</div></fieldset>";
      box.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", function () { path.push(id); setTimeout(function () { show(node.o[+inp.value][1]); }, 180); }); });
    }
    show("start");
  });

  /* ---------- 7. savings calculator ---------- */
  boot("savings", function (root, t, fr, $, val, money) {
    function run() {
      var p = +$("#sv-p").value, h = +$("#sv-h").value, c = +$("#sv-c").value, a = +$("#sv-a").value, hrs = p * h * 46 * a / 100;
      $("#sv-p-o").textContent = p; $("#sv-h-o").textContent = h + " h"; $("#sv-c-o").textContent = money(c) + (fr ? " / h" : "/h"); $("#sv-a-o").textContent = a + (fr ? " %" : "%");
      $("#sv-hours").textContent = Math.round(hrs).toLocaleString(fr ? "fr-CA" : "en-CA") + " h"; $("#sv-money").textContent = money(hrs * c, 100);
      $("#sv-days").textContent = Math.round(hrs / 7.5).toLocaleString(fr ? "fr-CA" : "en-CA");
    }
    root.addEventListener("input", run); run();
    $("#sv-go").addEventListener("click", function () { prefill("c-message", t.pre.replace("{h}", $("#sv-hours").textContent).replace("{m}", $("#sv-money").textContent)); });
  });

  /* ---------- 8. digital maturity quiz ---------- */
  boot("quiz", function (root, t, fr, $) {
    var box = $("#qz-box"), i = 0, ans = [];
    function q() {
      if (i >= t.q.length) return done();
      var x = t.q[i];
      box.innerHTML = '<div class="dg-prog"><i style="width:' + (i / t.q.length * 100) + '%"></i></div><fieldset class="tl-q dg-step"><legend><span>' + esc(x[1]) + "</span><output>" + (i + 1) + " / " + t.q.length + '</output></legend><div class="tl-opts c1">' + x[2].map(function (o, k) { return '<label><input type="radio" name="qz" value="' + k + '">' + esc(o) + "</label>"; }).join("") + "</div></fieldset>";
      box.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", function () { ans[i] = +inp.value; i++; setTimeout(q, 200); }); });
    }
    function done() {
      var tot = ans.reduce(function (a, b) { return a + b; }, 0), pct = Math.round(tot / (t.q.length * 2) * 100), area = {};
      t.q.forEach(function (x, k) { area[x[0]] = area[x[0]] || [0, 0]; area[x[0]][0] += ans[k]; area[x[0]][1] += 2; });
      var weak = Object.keys(area).sort(function (a, b) { return area[a][0] / area[a][1] - area[b][0] / area[b][1]; }).slice(0, 3), lvl = pct < 40 ? t.lv[0] : pct < 75 ? t.lv[1] : t.lv[2];
      box.innerHTML = '<div class="dg-step"><div class="qz-score">' + ring(pct, t.score).replace('class="ck-ring"', 'class="ck-ring" style="flex:none"') + '<div><h3 style="margin:0 0 6px">' + esc(lvl[0]) + '</h3><p class="tl-sub" style="margin:0">' + esc(lvl[1]) + '</p></div></div><h3 style="font-size:1.05rem">' + esc(t.recT) + '</h3><ul class="qz-recs">' + weak.map(function (a) { return "<li>" + esc(t.rec[a]) + "</li>"; }).join("") + '</ul><p style="margin:22px 0 0;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn--primary" id="qz-go" href="' + t.href + '">' + esc(t.cta) + '</a><button type="button" class="btn btn--outline" id="qz-re">' + esc(t.again) + "</button></p></div>";
      animate(box);
      $("#qz-go").addEventListener("click", function () { prefill("c-message", t.pre.replace("{p}", pct).replace("{l}", lvl[0]).replace("{a}", weak.map(function (a) { return t.area[a]; }).join(", "))); });
      $("#qz-re").addEventListener("click", function () { i = 0; ans = []; q(); });
    }
    q();
  });
})();
