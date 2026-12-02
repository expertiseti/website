/* Product name/link from config, web design prices, estimate and logo fields. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {}, FR = (document.documentElement.lang || "en").slice(0, 2) === "fr";
  function all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- product ---------- */
  var P = CFG.product || {};
  if (P.name) all("[data-product-name]").forEach(function (e) { e.textContent = P.name; });
  if (P.url) all("[data-product-link]").forEach(function (a) { a.href = P.url; a.hidden = false; });

  /* ---------- prices ---------- */
  var PR = { essential: 950, business: 2450, signature: 4900, logo: 350, language: 400, care: 59 };
  var cp = (CFG.webdesign || {}).prices || {};
  Object.keys(cp).forEach(function (k) { if (typeof cp[k] === "number") PR[k] = cp[k]; });
  function money(n) {
    try { return new Intl.NumberFormat(FR ? "fr-CA" : "en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n); }
    catch (e) { return "$" + n; }
  }
  all("[data-price]").forEach(function (e) { var k = e.getAttribute("data-price"); if (PR[k] != null) e.textContent = money(PR[k]); });

  /* ---------- web design form ---------- */
  var form = document.getElementById("wd-form"); if (!form) return;
  var pkg = form.querySelector("#wd-package"), out = document.getElementById("wd-estimate"), lines = document.getElementById("wd-lines"), field = document.getElementById("wd-estimate-field");
  var have = form.querySelector("[data-logo-have]"), up = form.querySelector("[data-logo-upload]"), link = form.querySelector("[data-logo-link]");
  if (CFG.cvUpload) { up.hidden = false; link.hidden = true; } else { up.hidden = true; up.querySelector("input").disabled = true; link.hidden = false; }

  function pkgKey() { var o = pkg.options[pkg.selectedIndex]; return o ? o.getAttribute("data-key") : null; }
  function label(el) { var t = el.closest("label").querySelector("span").cloneNode(true); var em = t.querySelector("em"); if (em) em.remove(); return t.textContent.trim(); }
  function update() {
    var logo = form.querySelector('input[name="logo"]:checked'), li = logo ? all('input[name="logo"]', form).indexOf(logo) : -1;
    have.hidden = li !== 0;
    var key = pkgKey(), total = 0, monthly = 0, rows = [];
    if (key && PR[key] != null) { total += PR[key]; rows.push([pkg.options[pkg.selectedIndex].textContent, money(PR[key])]); }
    if (li === 1) { total += PR.logo; rows.push([label(logo), money(PR.logo)]); }
    all("[data-addon]", form).forEach(function (c) {
      if (!c.checked) return; var k = c.getAttribute("data-addon");
      if (k === "care") { monthly += PR.care; rows.push([label(c), money(PR.care) + out.getAttribute("data-month")]); }
      else { total += PR[k]; rows.push([label(c), money(PR[k])]); }
    });
    var text;
    if (!pkg.value) text = out.getAttribute("data-empty");
    else if (!key) text = out.getAttribute("data-quote");
    else text = money(total) + (monthly ? " + " + money(monthly) + out.getAttribute("data-month") : "");
    out.textContent = text; out.classList.toggle("is-set", !!key);
    lines.innerHTML = ""; rows.forEach(function (r) { var el = document.createElement("li"), a = document.createElement("span"), b = document.createElement("strong"); a.textContent = r[0]; b.textContent = r[1]; el.appendChild(a); el.appendChild(b); lines.appendChild(el); });
    field.value = pkg.value ? text : "";
  }
  form.addEventListener("change", update);
  form.addEventListener("reset", function () { window.setTimeout(update, 0); });
  function pick(key) { all("option", pkg).forEach(function (o) { if (o.getAttribute("data-key") === key) o.selected = true; }); update(); }
  all("[data-pick]").forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-pick")); }); });
  var q = new URLSearchParams(window.location.search).get("package"); if (q) pick(q);
  update();
})();
