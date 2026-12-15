/* ExpertiseTI — live price-estimator demo (fictional roofing business, invented prices). Nothing is sent. */
(function () {
  "use strict";
  var box = document.querySelector("[data-demo-estimator]"); if (!box) return;
  var fr = box.getAttribute("data-lang") === "fr", $ = function (s) { return box.querySelector(s); };
  var MAT = { asphalt: { lo: 5.0, hi: 6.5, col: "#5b6274", en: "Asphalt shingles", fr: "Bardeaux d’asphalte" }, membrane: { lo: 9, hi: 12, col: "#8d99ae", en: "Membrane", fr: "Membrane" }, metal: { lo: 11, hi: 15, col: "#b5523b", en: "Metal", fr: "Tôle" } };
  var SLOPE = { low: { k: 1, y: 78, en: "Low", fr: "Faible" }, mid: { k: 1.12, y: 50, en: "Medium", fr: "Moyenne" }, steep: { k: 1.3, y: 22, en: "Steep", fr: "Forte" } };
  var FLOOR = { 1: 1, 2: 1.08, 3: 1.18 }, TEAR = { lo: 1.2, hi: 1.8 };
  var money = function (v) { var n = String(Math.round(v / 100) * 100).replace(/\B(?=(\d{3})+(?!\d))/g, fr ? " " : ","); return fr ? n + " $" : "$" + n; };
  var val = function (n) { return box.querySelector("input[name=" + n + "]:checked").value; };
  var state;
  function run() {
    var area = +$("#dm-area").value, m = MAT[val("mat")], s = SLOPE[val("slope")], f = val("floors"), tear = $("#dm-tear").checked;
    var k = s.k * FLOOR[f], lo = area * m.lo * k + (tear ? area * TEAR.lo : 0), hi = area * m.hi * k + (tear ? area * TEAR.hi : 0);
    $("#dm-area-o").textContent = area.toLocaleString(fr ? "fr-CA" : "en-CA") + (fr ? " pi²" : " sq ft");
    $("#dm-range").textContent = money(lo) + (fr ? " à " : " – ") + money(hi);
    var L = [[fr ? "Revêtement" : "Material", fr ? m.fr : m.en], [fr ? "Superficie" : "Surface", $("#dm-area-o").textContent], [fr ? "Pente" : "Slope", fr ? s.fr : s.en],
      [fr ? "Hauteur" : "Height", f + (fr ? (f === "1" ? " étage" : " étages" + (f === "3" ? " ou plus" : "")) : (f === "1" ? " storey" : " storeys" + (f === "3" ? " or more" : "")))],
      [fr ? "Enlèvement de l’ancien toit" : "Old roofing removal", tear ? (fr ? "Compris" : "Included") : (fr ? "Non" : "No")]];
    $("#dm-lines").innerHTML = L.map(function (x) { return "<li><span>" + x[0] + "</span><b>" + x[1] + "</b></li>"; }).join("");
    var roof = box.querySelector(".roof"); roof.setAttribute("d", "M50 112 L170 " + s.y + " L290 112 Z"); roof.setAttribute("fill", m.col);

    state = { L: L, range: $("#dm-range").textContent }; $("#dm-sent").hidden = true;
  }
  box.addEventListener("input", run); run();
  $("#dm-send").addEventListener("click", function () {
    var d = $("#dm-sent");
    d.innerHTML = "<b>" + (fr ? "Dans un vrai outil, voici ce que le couvreur recevrait par courriel et par texto :" : "In a real tool, this is what the roofer would receive by email and text message:") + "</b><pre>" +
      (fr ? "Nouvelle demande de soumission\n" : "New quote request\n") + state.L.map(function (x) { return x[0] + " : " + x[1]; }).join("\n").replace(/ :/g, fr ? " :" : ":") + "\n" + (fr ? "Estimation affichée : " : "Estimate shown: ") + state.range + "</pre>";
    d.hidden = false; d.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
})();
