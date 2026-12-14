(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  window.dataLayer = window.dataLayer || [];

  function push(ev) { window.dataLayer.push(ev); }

  function carryQuery() {
    if (location.search.length < 2) return;
    var incoming = new URLSearchParams(location.search);
    document.querySelectorAll("a[data-cta]").forEach(function (a) {
      try {
        var url = new URL(a.getAttribute("href"), location.href);
        incoming.forEach(function (v, k) {
          if (k === "fv") return;
          if (url.searchParams.has(k)) url.searchParams.set(k, v);
          else url.searchParams.append(k, v);
        });
        a.href = url.toString();
      } catch (e) {}
    });
  }

  function trackClicks() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-cta]");
      if (a) push({ event: "cta_click", cta_position: a.getAttribute("data-cta"), fv_variant: doc.dataset.fv, media: doc.dataset.media });
    });
    document.querySelectorAll(".quiz input").forEach(function (i) {
      i.addEventListener("change", function () { push({ event: "quiz_answer", quiz_q: i.name, quiz_a: i.value }); });
    });
    document.querySelectorAll("details").forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) push({ event: "details_open", label: (d.querySelector("summary") || {}).textContent.trim().slice(0, 40) });
      });
    });
  }

  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  function sticky() {
    var bar = document.getElementById("sticky");
    var first = document.querySelector('.cta[data-n="1"]');
    var last = document.getElementById("cta-final");
    if (!bar || !first || !("IntersectionObserver" in window)) return;
    var passedFirst = false, finalVisible = false;
    var link = bar.querySelector("a");
    function update() {
      var show = passedFirst && !finalVisible;
      bar.classList.toggle("is-show", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      link.tabIndex = show ? 0 : -1;
    }
    new IntersectionObserver(function (en) {
      var e = en[0];
      passedFirst = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    }).observe(first);
    new IntersectionObserver(function (en) {
      finalVisible = en[0].isIntersecting;
      update();
    }).observe(last);
  }

  function init() {
    carryQuery();
    trackClicks();
    reveal();
    sticky();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
