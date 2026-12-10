(function () {
  "use strict";

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    h = (h || "#f6f3ec").trim();
    if (h[0] !== "#" || h.length < 7) return [246, 243, 236];
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }

  window.DoglabPointer = { x: 0, y: 0, on: false };
  window.addEventListener("pointermove", function (e) {
    window.DoglabPointer.x = e.clientX;
    window.DoglabPointer.y = e.clientY;
    window.DoglabPointer.on = true;
  }, { passive: true });
  window.addEventListener("pointerdown", function (e) {
    window.DoglabPointer.x = e.clientX;
    window.DoglabPointer.y = e.clientY;
    window.DoglabPointer.on = true;
  }, { passive: true });
  window.addEventListener("pointerup", function () { window.DoglabPointer.on = false; });
  window.addEventListener("pointercancel", function () { window.DoglabPointer.on = false; });

  window.DoglabGate = function (opts) {
    opts = opts || {};
    var root = document.documentElement;
    var reduced = root.classList.contains("prm");
    var gate = document.getElementById("gate");
    var sticky = document.querySelector(".gate-sticky");
    var canvas = document.getElementById("vortex");
    var label = document.getElementById("gateLabel");
    var scifi = document.querySelector(".scifi");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!gate) return;

    function cream() {
      return hex(getComputedStyle(root).getPropertyValue("--cream"));
    }
    function setBeyond(on) {
      root.classList.toggle("beyond", on);
      if (meta) meta.setAttribute("content", on ? "#061008" : getComputedStyle(root).getPropertyValue("--cream").trim() || "#f6f3ec");
    }
    function nav() {
      var links = document.querySelectorAll("nav a");
      var mark = window.innerHeight * 0.34;
      var current = "";
      ["services", "photos", "why", "contacts"].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var r = el.getBoundingClientRect();
        if (r.top < mark && r.bottom > mark) current = id;
      });
      for (var i = 0; i < links.length; i++) {
        var id = (links[i].getAttribute("href") || "").replace("#", "");
        if (id && id === current) links[i].setAttribute("aria-current", "page");
        else links[i].removeAttribute("aria-current");
      }
    }
    function progress() {
      var rect = gate.getBoundingClientRect();
      var total = Math.max(1, gate.offsetHeight - window.innerHeight);
      var scrolled = -rect.top;
      return {
        p: clamp(scrolled / total, 0, 1),
        past: scrolled > total + 4,
        visible: rect.bottom > -20 && rect.top < window.innerHeight + 20
      };
    }
    function paint(p) {
      if (!sticky) return;
      var c = cream();
      var t = smooth(clamp((p - 0.02) / 0.5, 0, 1));
      var r, g, b;
      if (t < 0.45) {
        var u = t / 0.45;
        r = lerp(c[0], 22, u); g = lerp(c[1], 62, u); b = lerp(c[2], 16, u);
      } else {
        var v = (t - 0.45) / 0.55;
        r = lerp(22, 6, v); g = lerp(62, 16, v); b = lerp(16, 8, v);
      }
      sticky.style.background = "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
    }

    if (reduced || !opts.onFrame) {
      function calm() {
        setBeyond(scifi && scifi.getBoundingClientRect().top < 72);
        nav();
      }
      calm();
      window.addEventListener("scroll", calm, { passive: true });
      window.addEventListener("resize", calm);
      return;
    }

    var spin = 0;
    var last = performance.now();
    var running = true;
    var ctx = null;
    var dpr = 1;
    if (canvas && opts.mode !== "layer") {
      var kind = opts.mode === "webgl" ? "webgl" : "2d";
      if (kind === "webgl") ctx = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false }) || canvas.getContext("experimental-webgl");
      if (!ctx) ctx = canvas.getContext("2d", { alpha: true });
    }
    function resize() {
      if (!canvas || !sticky) return;
      var w = Math.max(1, sticky.clientWidth || window.innerWidth);
      var h = Math.max(1, sticky.clientHeight || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1.2 : 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      if (ctx && ctx.canvas && ctx.viewport) ctx.viewport(0, 0, canvas.width, canvas.height);
      if (opts.onResize) opts.onResize({ canvas: canvas, ctx: ctx, dpr: dpr, w: w, h: h });
    }
    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var m = progress();
      spin += dt * (0.6 + m.p * m.p * 3.6);
      root.style.setProperty("--open", m.p.toFixed(4));
      root.style.setProperty("--spin", spin.toFixed(3));
      setBeyond(m.p > 0.42 || m.past);
      paint(m.p);
      if (label) label.style.opacity = m.p < 0.16 ? String(1 - m.p / 0.16) : "0";
      nav();
      if (m.visible || (m.p > 0 && m.p < 1)) {
        opts.onFrame({
          canvas: canvas,
          ctx: ctx,
          p: m.p,
          spin: spin,
          clock: now / 1000,
          w: sticky.clientWidth || window.innerWidth,
          h: sticky.clientHeight || window.innerHeight,
          dpr: dpr,
          mobile: window.innerWidth < 800
        });
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) running = false;
      else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    });
  };
})();
