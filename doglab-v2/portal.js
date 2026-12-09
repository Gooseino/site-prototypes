(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = root.classList.contains("prm");
  var gate = document.getElementById("gate");
  var canvas = document.getElementById("vortex");
  var sticky = document.querySelector(".gate-sticky");
  var label = document.getElementById("gateLabel");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var scifi = document.querySelector(".scifi");
  if (!gate) return;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function setBeyond(on) {
    root.classList.toggle("beyond", on);
    if (themeMeta) themeMeta.setAttribute("content", on ? "#061008" : "#f6f3ec");
  }

  function sectionCurrent() {
    var links = document.querySelectorAll("nav a");
    var current = "";
    var mark = window.innerHeight * 0.35;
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

  if (reduced || !canvas || !sticky) {
    function calmHeader() {
      var top = scifi ? scifi.getBoundingClientRect().top : 9999;
      setBeyond(top < 72);
      sectionCurrent();
    }
    calmHeader();
    window.addEventListener("scroll", calmHeader, { passive: true });
    window.addEventListener("resize", calmHeader);
    return;
  }

  var ctx = canvas.getContext("2d", { alpha: true });
  var dpr = 1;
  var spin = 0;
  var last = performance.now();
  var running = true;
  var stars = [];
  var splashes = [];
  var ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false, vx: 0, vy: 0, energy: 0 };
  function trackPointer(e) {
    var rect = sticky.getBoundingClientRect();
    var nx = e.clientX - rect.left;
    var ny = e.clientY - rect.top;
    ptr.vx = nx - ptr.tx;
    ptr.vy = ny - ptr.ty;
    ptr.tx = nx;
    ptr.ty = ny;
    ptr.on = true;
    ptr.energy = Math.min(28, ptr.energy + Math.hypot(ptr.vx, ptr.vy) * 0.08);
  }
  window.addEventListener("pointermove", trackPointer, { passive: true });
  window.addEventListener("pointerdown", trackPointer, { passive: true });
  window.addEventListener("pointerup", function () { ptr.on = false; }, { passive: true });
  window.addEventListener("pointercancel", function () { ptr.on = false; }, { passive: true });

  function narrow() { return window.innerWidth < 800; }

  function makeStars() {
    var count = narrow() ? 50 : 110;
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() < 0.08 ? 1.7 : Math.random() * 1.1 + 0.3,
        p: Math.random() * Math.PI * 2,
        a: 0.25 + Math.random() * 0.7
      });
    }
  }

  function resize() {
    var rect = sticky.getBoundingClientRect();
    var w = Math.max(1, rect.width || window.innerWidth);
    var h = Math.max(1, rect.height || window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, narrow() ? 1.25 : 1.6);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
  }

  function progress() {
    var rect = gate.getBoundingClientRect();
    var total = Math.max(1, gate.offsetHeight - window.innerHeight);
    var scrolled = -rect.top;
    return {
      p: clamp(scrolled / total, 0, 1),
      past: scrolled > total + 8,
      visible: rect.bottom > -40 && rect.top < window.innerHeight + 40
    };
  }

  function wobbleRadius(base, ang, clock, amount) {
    return base
      + Math.sin(ang * 5 + clock * 2.4) * amount
      + Math.sin(ang * 9 - clock * 3.1) * amount * 0.45
      + Math.sin(ang * 2.2 + clock * 1.3) * amount * 0.35;
  }

  function gooDisc(cx, cy, radiusFn, steps) {
    ctx.beginPath();
    for (var i = 0; i <= steps; i++) {
      var ang = (i / steps) * Math.PI * 2;
      var rad = radiusFn(ang);
      var x = cx + Math.cos(ang) * rad;
      var y = cy + Math.sin(ang) * rad * 0.98;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function ribbon(cx, cy, base, turns, inner, outer, width, steps) {
    var left = [];
    var right = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var ang = base + turns * Math.pow(t, 0.9);
      var r = inner + (outer - inner) * Math.pow(t, 0.75);
      var wob = Math.sin(ang * 3 + base) * (outer * 0.02);
      var rr = r + wob;
      var x = cx + Math.cos(ang) * rr;
      var y = cy + Math.sin(ang) * rr * 0.98;
      var px = -Math.sin(ang);
      var py = Math.cos(ang);
      var w = width * (1.15 - t * 0.75);
      left.push(x + px * w, y + py * w);
      right.push(x - px * w * 0.72, y - py * w * 0.72);
    }
    ctx.beginPath();
    ctx.moveTo(left[0], left[1]);
    for (var j = 2; j < left.length; j += 2) ctx.lineTo(left[j], left[j + 1]);
    for (var k = right.length - 2; k >= 0; k -= 2) ctx.lineTo(right[k], right[k + 1]);
    ctx.closePath();
  }

  function draw(clock, p) {
    var w = sticky.clientWidth || window.innerWidth;
    var h = sticky.clientHeight || window.innerHeight;
    var mobile = w < 800;
    ctx.clearRect(0, 0, w, h);
    ptr.x += (ptr.tx - ptr.x) * 0.28;
    ptr.y += (ptr.ty - ptr.y) * 0.28;
    ptr.energy *= 0.94;

    var grow = smooth(p);
    var popT = clamp(p / 0.16, 0, 1);
    var pop = popT < 0.55 ? (popT / 0.55) * 1.28 : 1.28 - ((popT - 0.55) / 0.45) * 0.28;
    if (p > 0.16) pop = 1;
    var minSide = Math.min(w, h);
    var maxSide = Math.max(w, h);
    var outer = lerp(minSide * 0.18, maxSide * 0.78, grow) * (p < 0.18 ? lerp(0.62, 1, pop) : 1);
    var inner = lerp(outer * 0.22, outer * 0.66, grow);
    var pull = ptr.on ? 0.16 + grow * 0.1 : 0.04;
    var cx = w * 0.5 + clamp(ptr.x - w * 0.5, -w * 0.16, w * 0.16) * pull;
    var cy = h * 0.5 + clamp(ptr.y - h * 0.5, -h * 0.14, h * 0.14) * pull;
    var aim = Math.atan2((ptr.on ? ptr.y : h * 0.5) - cy, (ptr.on ? ptr.x : w * 0.5) - cx);
    var steps = mobile ? 48 : 78;
    var rimWob = outer * (0.045 + grow * 0.03 + ptr.energy * 0.004);

    if (p > 0.28) {
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.55 + 0.45 * Math.sin(clock * 1.4 + s.p);
        ctx.globalAlpha = s.a * tw * clamp((p - 0.28) / 0.4, 0, 1);
        ctx.fillStyle = "#f3ffe8";
        ctx.fillRect(s.x * w, s.y * h, s.r, s.r);
      }
      ctx.globalAlpha = 1;
    }

    function rim(ang) { return wobbleRadius(outer, ang, clock, rimWob); }
    function rimIn(ang) { return wobbleRadius(outer * 0.9, ang, clock, rimWob * 0.8); }

    gooDisc(cx, cy, rim, steps);
    ctx.fillStyle = "#06210e";
    ctx.fill();

    gooDisc(cx, cy, rimIn, steps);
    var liquid = ctx.createRadialGradient(cx, cy, inner * 0.15, cx, cy, outer);
    liquid.addColorStop(0, "rgba(255,255,236,0.98)");
    liquid.addColorStop(0.16, "rgba(223,255,120,0.96)");
    liquid.addColorStop(0.38, "rgba(140,255,40,0.92)");
    liquid.addColorStop(0.62, "rgba(46,190,36,0.9)");
    liquid.addColorStop(0.84, "rgba(14,110,28,0.88)");
    liquid.addColorStop(1, "rgba(6,60,16,0.95)");
    ctx.fillStyle = liquid;
    ctx.fill();

    var arms = mobile ? 4 : 5;
    var turns = lerp(Math.PI * 3.1, Math.PI * 6.2, grow);
    var armW = outer * (mobile ? 0.085 : 0.074);
    for (var a = 0; a < arms; a++) {
      ribbon(cx, cy, spin + a * (Math.PI * 2 / arms), turns, inner * 0.72, outer * 0.9, armW, mobile ? 36 : 52);
      ctx.fillStyle = a % 2 ? "rgba(6,70,18,0.72)" : "rgba(12,100,24,0.58)";
      ctx.fill();
      ctx.lineWidth = mobile ? 2 : 3;
      ctx.strokeStyle = "rgba(4,40,12,0.55)";
      ctx.stroke();
    }
    ctx.globalAlpha = 0.55;
    for (a = 0; a < arms; a++) {
      ribbon(cx, cy, spin * 1.15 + a * (Math.PI * 2 / arms) + 0.4, turns * 0.92, inner * 0.85, outer * 0.78, armW * 0.38, mobile ? 28 : 40);
      ctx.fillStyle = "rgba(236,255,170,0.55)";
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var core = ctx.createRadialGradient(cx, cy, 0, cx, cy, inner);
    core.addColorStop(0, "rgba(255,255,245,0.95)");
    core.addColorStop(0.45, "rgba(210,255,120,0.55)");
    core.addColorStop(1, "rgba(120,255,50,0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();

    var bubbles = mobile ? 7 : 12;
    for (i = 0; i < bubbles; i++) {
      var bt = (clock * 0.22 + i / bubbles) % 1;
      var bang = spin * 0.6 + i * 1.7;
      var brad = inner * 0.3 + (outer * 0.75 - inner * 0.3) * bt;
      var bx = cx + Math.cos(bang) * brad;
      var by = cy + Math.sin(bang) * brad * 0.98;
      ctx.beginPath();
      ctx.arc(bx, by, (1 - bt) * (mobile ? 5 : 7) + 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(245,255,210," + (0.35 + (1 - bt) * 0.4) + ")";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    gooDisc(cx, cy, rim, steps);
    ctx.lineWidth = mobile ? 8 : 12;
    ctx.strokeStyle = "#07160c";
    ctx.stroke();
    ctx.lineWidth = mobile ? 3 : 4.5;
    ctx.strokeStyle = "rgba(236,255,160,0.95)";
    gooDisc(cx, cy, function (ang) { return wobbleRadius(outer * 0.94, ang, clock, rimWob * 0.7); }, steps);
    ctx.stroke();

    if (p > 0.03 && p < 0.3) {
      var shock = (p - 0.03) / 0.27;
      ctx.beginPath();
      ctx.arc(cx, cy, outer * (1.05 + shock * 0.55), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(210,255,90," + (1 - shock) * 0.7 + ")";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    var spawn = mobile ? 2 : 4;
    if (ptr.energy > 6) spawn += mobile ? 1 : 3;
    var cap = mobile ? 48 : 110;
    for (i = 0; i < spawn && splashes.length < cap; i++) {
      var near = ptr.on && Math.random() < 0.55;
      var ang = near ? aim + (Math.random() - 0.5) * 0.9 : Math.random() * Math.PI * 2;
      var speed = outer * (0.004 + Math.random() * 0.012) * (1 + ptr.energy * 0.04);
      splashes.push({
        x: cx + Math.cos(ang) * outer * 0.96,
        y: cy + Math.sin(ang) * outer * 0.96,
        vx: Math.cos(ang) * speed + ptr.vx * 0.15,
        vy: Math.sin(ang) * speed + ptr.vy * 0.15,
        life: 1,
        sz: (mobile ? 4 : 6) + Math.random() * 6
      });
    }
    for (i = splashes.length - 1; i >= 0; i--) {
      var sp = splashes[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.04;
      sp.life -= mobile ? 0.025 : 0.018;
      if (sp.life <= 0) { splashes.splice(i, 1); continue; }
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.life > 0.5 ? "#d6ff4a" : "#f4ffc8";
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, sp.sz * 0.55 * sp.life, sp.sz * sp.life, Math.atan2(sp.vy, sp.vx), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var sparks = mobile ? 12 : 22;
    ctx.lineWidth = 1.7;
    for (i = 0; i < sparks; i++) {
      var life = (clock * (1.1 + ptr.energy * 0.05) + i * 0.11) % 1;
      var ang = -spin * 1.8 + i * 0.7 + (ptr.on ? aim * 0.15 : 0);
      var dist = outer * (1 + life * (0.28 + ptr.energy * 0.01));
      var x = cx + Math.cos(ang) * dist;
      var y = cy + Math.sin(ang) * dist;
      ctx.strokeStyle = "rgba(255,255,220," + (1 - life) * 0.9 + ")";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * (10 + life * 22), y + Math.sin(ang) * (10 + life * 22));
      ctx.stroke();
    }
  }

  function paintBg(p) {
    var t = smooth(clamp((p - 0.02) / 0.55, 0, 1));
    var r, g, b;
    if (t < 0.45) {
      var u = t / 0.45;
      r = lerp(246, 24, u);
      g = lerp(243, 64, u);
      b = lerp(236, 18, u);
    } else {
      var v = (t - 0.45) / 0.55;
      r = lerp(24, 6, v);
      g = lerp(64, 16, v);
      b = lerp(18, 8, v);
    }
    sticky.style.background = "rgb(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(b) + ")";
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var m = progress();
    var speed = 1.05 + smooth(m.p) * smooth(m.p) * 6.4 + Math.min(3.2, ptr.energy * 0.12);
    spin += dt * speed;
    setBeyond(m.p > 0.42 || m.past);
    paintBg(m.p);
    if (label) label.style.opacity = m.p < 0.16 ? String(1 - m.p / 0.16) : "0";
    if (m.visible || (m.p > 0 && m.p < 1)) draw(now / 1000, m.p);
    sectionCurrent();
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) running = false;
    else if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  });
})();
