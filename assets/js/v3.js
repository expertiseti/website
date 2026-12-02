/* v3 interactions: pointer light, card tilt and spotlight, magnetic buttons,
   rotating hero word, animated counters. No dependencies. */
(function () {
  "use strict";
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var FR = (document.documentElement.lang || "en").slice(0, 2) === "fr";

  /* ---------- soft light that follows the pointer ---------- */
  if (FINE && !REDUCE) {
    var aura = document.createElement("div"); aura.className = "cursor-aura"; aura.setAttribute("aria-hidden", "true");
    document.body.appendChild(aura);
    var ax = window.innerWidth / 2, ay = window.innerHeight / 3, gx = ax, gy = ay, running = false;
    var loop = function () {
      ax += (gx - ax) * 0.12; ay += (gy - ay) * 0.12;
      aura.style.transform = "translate3d(" + (ax - 300).toFixed(1) + "px," + (ay - 300).toFixed(1) + "px,0)";
      if (Math.abs(gx - ax) + Math.abs(gy - ay) > 0.5) window.requestAnimationFrame(loop); else running = false;
    };
    window.addEventListener("pointermove", function (e) { gx = e.clientX; gy = e.clientY; if (!running) { running = true; window.requestAnimationFrame(loop); } }, { passive: true });
    loop();
  }

  /* ---------- spotlight + tilt on cards, magnetic primary buttons ---------- */
  var tilted = null, pulled = null;
  function release() { if (tilted) { tilted.style.transform = ""; tilted.style.transition = ""; tilted = null; } }
  function drop() { if (pulled) { pulled.style.transform = ""; pulled = null; } }
  document.addEventListener("pointermove", function (e) {
    var t = e.target; if (!t.closest) return;
    var c = t.closest(".card, .step, .job, .stat-cell");
    if (c) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px"); }
    if (!FINE || REDUCE) return;
    var card = t.closest(".card");
    if (card !== tilted) release();
    if (card) {
      var b = card.getBoundingClientRect(), px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
      card.style.transition = "transform .12s ease-out, box-shadow .25s, border-color .25s";
      card.style.transform = "perspective(900px) rotateX(" + (-py * 5).toFixed(2) + "deg) rotateY(" + (px * 6).toFixed(2) + "deg) translateY(-4px)";
      tilted = card;
    }
    var btn = t.closest(".btn--primary");
    if (btn !== pulled) drop();
    if (btn) {
      var q = btn.getBoundingClientRect();
      btn.style.transform = "translate(" + ((e.clientX - q.left - q.width / 2) * 0.16).toFixed(1) + "px," + ((e.clientY - q.top - q.height / 2) * 0.28 - 2).toFixed(1) + "px)";
      pulled = btn;
    }
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { release(); drop(); });

  /* ---------- rotating word in the hero title ---------- */
  var word = document.querySelector(".hero h1 .text-grad");
  if (word && !REDUCE) {
    var words = FR ? ["résultats", "décisions", "croissance"] : ["results", "decisions", "growth"], wi = 0;
    window.setInterval(function () {
      if (document.hidden) return;
      word.classList.add("is-out");
      window.setTimeout(function () { wi = (wi + 1) % words.length; word.textContent = words[wi]; word.classList.remove("is-out"); }, 360);
    }, 2800);
  }

  /* ---------- counters ---------- */
  var nums = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if (nums.length && "IntersectionObserver" in window && !REDUCE) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; io.unobserve(x.target);
        var el = x.target, to = +el.getAttribute("data-count"), from = to > 1000 ? to - 30 : 0, t0 = null;
        var step = function (now) {
          if (t0 === null) t0 = now;
          var k = Math.min(1, (now - t0) / 1300), e = 1 - Math.pow(1 - k, 3);
          el.textContent = String(Math.round(from + (to - from) * e));
          if (k < 1) window.requestAnimationFrame(step);
        };
        el.textContent = String(from); window.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }
})();
