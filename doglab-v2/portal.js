(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = root.classList.contains("prm");
  var canvas = document.getElementById("vortex");
  var track = document.getElementById("track");
  var dock = document.getElementById("dock");
  var hint = document.getElementById("hint");
  if (!canvas || !track) return;

  var ctx = canvas.getContext("2d", { alpha: true });
  var stars = [];
  var sprite = makeSprite();
  var dpr = 1;
  var priceShift = 0;
  var galleryShift = 0;
  var spin = 0;
  var last = performance.now();
  var lastDock = "";
  var running = !reduced;

  var beats = {
    hero: document.querySelector(".beat-hero"),
    services: document.querySelector(".beat-services"),
    photos: document.querySelector(".beat-photos"),
    why: document.querySelector(".beat-why")
  };
  var priceStream = document.querySelector("#services .stream");
  var photoStream = document.querySelector("#photos .stream");

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function range(p, a, b) { return smooth((p - a) / (b - a)); }

  function narrow() { return window.innerWidth < 800; }

  function makeSprite() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var rad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rad.addColorStop(0, "rgba(255,255,236,1)");
    rad.addColorStop(0.2, "rgba(226,255,150,0.95)");
    rad.addColorStop(0.48, "rgba(120,255,40,0.28)");
    rad.addColorStop(1, "rgba(120,255,40,0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  function makeStars() {
    var area = window.innerWidth * window.innerHeight;
    var count = Math.max(40, Math.min(narrow() ? 70 : 140, Math.round(area / 12000)));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() < 0.07 ? 1.8 : Math.random() * 1.15 + 0.25,
        p: Math.random() * Math.PI * 2,
        a: 0.25 + Math.random() * 0.75
      });
    }
  }

  function resize() {
    var cap = narrow() ? 1.25 : 1.6;
    dpr = Math.min(window.devicePixelRatio || 1, cap);
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
    measure();
  }

  function measure() {
    if (priceStream) {
      var pw = priceStream.parentElement;
      priceShift = Math.max(0, priceStream.scrollHeight - pw.clientHeight);
    }
    if (photoStream) {
      var gw = photoStream.parentElement;
      galleryShift = Math.max(0, photoStream.scrollWidth - gw.clientWidth);
    }
  }

  function metrics() {
    var rect = track.getBoundingClientRect();
    var total = Math.max(1, track.offsetHeight - window.innerHeight);
    var scrolled = -rect.top;
    return {
      p: clamp(scrolled / total, 0, 1),
      past: clamp((scrolled - total) / window.innerHeight, 0, 1)
    };
  }

  function ribbon(cx, cy, base, turns, inner, outer, wobAmp, steps) {
    var left = [];
    var right = [];
    var mid = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var ang = base + turns * Math.pow(t, 0.92);
      var r = inner + (outer - inner) * Math.pow(t, 0.78);
      var wob = Math.sin(ang * 2.1 + base) * wobAmp * (1 - t * 0.35);
      var rr = r + wob;
      var x = cx + Math.cos(ang) * rr;
      var y = cy + Math.sin(ang) * rr;
      var px = -Math.sin(ang);
      var py = Math.cos(ang);
      var w = lerp(inner * 0.085, outer * 0.012, t);
      left.push(x + px * w, y + py * w);
      right.push(x - px * w * 0.65, y - py * w * 0.65);
      mid.push(x, y, ang);
    }
    ctx.beginPath();
    ctx.moveTo(left[0], left[1]);
    for (var j = 2; j < left.length; j += 2) ctx.lineTo(left[j], left[j + 1]);
    for (var k = right.length - 2; k >= 0; k -= 2) ctx.lineTo(right[k], right[k + 1]);
    ctx.closePath();
    return mid;
  }

  function draw(clock, open, past) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var mobile = w < 800;
    ctx.clearRect(0, 0, w, h);

    var i, s, tw;
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      tw = 0.55 + 0.45 * Math.sin(clock * 1.3 + s.p);
      ctx.globalAlpha = s.a * tw * (1 - past * 0.35);
      ctx.fillStyle = i % 5 === 0 ? "#e9ffb0" : "#f4fff6";
      ctx.fillRect(s.x * w, s.y * h, s.r, s.r);
    }
    ctx.globalAlpha = 1;

    var openVis = open * (1 - Math.min(1, past) * 0.82);
    var minSide = Math.min(w, h);
    var maxSide = Math.max(w, h);
    var outer = lerp(minSide * (mobile ? 0.3 : 0.33), maxSide * (mobile ? 0.62 : 0.56), openVis);
    var inner = lerp(outer * 0.46, outer * (mobile ? 0.72 : 0.74), openVis);
    var cx = w * 0.5;
    var cy = h * 0.5;
    var follow = 1 - openVis;
    var mascot = document.querySelector(".mascot-wrap");
    if (follow > 0.04 && mascot) {
      var rect = mascot.getBoundingClientRect();
      if (rect.width > 20 && rect.bottom > 0 && rect.top < h) {
        cx = lerp(w * 0.5, rect.left + rect.width / 2, follow);
        cy = lerp(h * 0.5, rect.top + rect.height * 0.42, follow);
      }
    }

    var neb = ctx.createRadialGradient(cx, cy, inner * 0.15, cx, cy, outer * 1.15);
    neb.addColorStop(0, "rgba(170,255,70," + (0.05 + openVis * 0.08) + ")");
    neb.addColorStop(0.55, "rgba(40,140,40,0.05)");
    neb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb;
    ctx.beginPath();
    ctx.arc(cx, cy, outer * 1.15, 0, Math.PI * 2);
    ctx.fill();

    var throat = ctx.createRadialGradient(cx, cy, inner * 0.1, cx, cy, inner);
    throat.addColorStop(0, "rgba(2,8,4,0.35)");
    throat.addColorStop(0.7, "rgba(2,8,4,0.05)");
    throat.addColorStop(1, "rgba(190,255,80,0.05)");
    ctx.fillStyle = throat;
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();

    var grad = ctx.createRadialGradient(cx, cy, inner * 0.55, cx, cy, outer);
    grad.addColorStop(0, "rgba(255,255,220,0.95)");
    grad.addColorStop(0.18, "rgba(214,255,70,0.9)");
    grad.addColorStop(0.5, "rgba(110,255,50,0.55)");
    grad.addColorStop(0.82, "rgba(40,180,40,0.16)");
    grad.addColorStop(1, "rgba(20,80,20,0)");

    var arms = mobile ? 4 : 5;
    var steps = mobile ? 46 : 68;
    var turns = lerp(Math.PI * 3.3, Math.PI * 5.4, openVis);
    var wob = lerp(4, 14 + openVis * 8, openVis);
    var a;
    ctx.fillStyle = grad;
    for (a = 0; a < arms; a++) {
      ctx.globalAlpha = 0.42 + openVis * 0.18;
      ribbon(cx, cy, spin + a * (Math.PI * 2 / arms), turns, inner * 0.92, outer, wob, steps);
      ctx.fill();
    }
    ctx.globalAlpha = 0.22;
    var backTurns = turns * 0.8;
    for (a = 0; a < 3; a++) {
      ribbon(cx, cy, -spin * 1.25 + a * (Math.PI * 2 / 3), backTurns, inner, outer * 0.96, wob * 0.6, mobile ? 32 : 48);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spin);
    ctx.strokeStyle = "rgba(244,255,210,0.9)";
    ctx.lineWidth = mobile ? 2 : 2.6;
    ctx.shadowColor = "rgba(180,255,60,0.85)";
    ctx.shadowBlur = mobile ? 8 : 16;
    ctx.beginPath();
    ctx.arc(0, 0, inner * 0.98, 0, Math.PI * 1.35);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    var streaks = mobile ? 28 : 56;
    var streakLen = lerp(6, 28, openVis);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "rgba(220,255,140,0.45)";
    ctx.beginPath();
    for (i = 0; i < streaks; i++) {
      var arm = i % arms;
      var t = (i % (streaks / arms)) / (streaks / arms);
      var ang = spin * 1.15 + arm * (Math.PI * 2 / arms) + turns * t;
      var r = inner + (outer - inner) * t;
      var x = cx + Math.cos(ang) * r;
      var y = cy + Math.sin(ang) * r;
      ctx.moveTo(x, y);
      ctx.lineTo(x - Math.sin(ang) * streakLen, y + Math.cos(ang) * streakLen);
    }
    ctx.stroke();

    var sparks = mobile ? 36 : 80;
    var sparkSize = mobile ? 10 : 14;
    for (i = 0; i < sparks; i++) {
      arm = i % arms;
      t = (i / sparks);
      ang = spin * (1.05 + arm * 0.02) + arm * (Math.PI * 2 / arms) + turns * t;
      r = inner + (outer - inner) * Math.pow(t, 0.9);
      var bob = Math.sin(ang * 3 + clock * 2) * (3 + openVis * 6);
      x = cx + Math.cos(ang) * (r + bob);
      y = cy + Math.sin(ang) * (r + bob);
      var sz = sparkSize * (1.05 - t * 0.65);
      ctx.globalAlpha = (0.25 + (1 - t) * 0.6) * (1 - past * 0.4);
      ctx.drawImage(sprite, x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-spin * 0.35);
    ctx.strokeStyle = "rgba(190,255,70,0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 11]);
    ctx.beginPath();
    ctx.arc(0, 0, outer * 1.02, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    var ticks = mobile ? 36 : 56;
    for (i = 0; i < ticks; i++) {
      ang = (i / ticks) * Math.PI * 2;
      var long = i % 4 === 0;
      var r0 = outer * (long ? 1.04 : 1.06);
      var r1 = outer * (long ? 1.14 : 1.1);
      ctx.strokeStyle = long ? "rgba(230,255,160,0.8)" : "rgba(170,255,70,0.4)";
      ctx.lineWidth = long ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();

    var drips = past > 0.28 ? 0 : (mobile ? 5 : 7);
    for (i = 0; i < drips; i++) {
      ang = Math.PI / 2 + (i - (drips - 1) / 2) * 0.16;
      var len = (16 + (i % 3) * 10) * (0.45 + openVis * 0.9) * (0.75 + 0.25 * Math.sin(clock * 2.2 + i));
      x = cx + Math.cos(ang) * outer * 0.98;
      y = cy + Math.sin(ang) * outer * 0.98;
      ctx.fillStyle = "rgba(168,255,60,0.72)";
      ctx.beginPath();
      ctx.ellipse(x, y + len * 0.55, 4 + openVis * 2.5, Math.max(6, len), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(230,255,170,0.9)";
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    var flecks = mobile ? 6 : 10;
    for (i = 0; i < flecks; i++) {
      ang = spin * 0.9 + i * (Math.PI * 2 / flecks);
      r = outer * (0.98 + 0.03 * Math.sin(clock * 3 + i));
      x = cx + Math.cos(ang) * r;
      y = cy + Math.sin(ang) * r;
      ctx.fillStyle = "rgba(190,255,70,0.55)";
      ctx.beginPath();
      ctx.ellipse(x, y, 3, 8 + openVis * 6, ang + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  var beatState = [];

  function setBeat(el, opacity, ty, scale) {
    if (!el) return;
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = "translate3d(0," + ty.toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
    beatState.push({ el: el, opacity: opacity });
  }

  function commitBeats() {
    var best = null;
    var bestO = 0.4;
    var i;
    for (i = 0; i < beatState.length; i++) {
      if (beatState[i].opacity >= bestO) {
        best = beatState[i].el;
        bestO = beatState[i].opacity;
      }
    }
    for (i = 0; i < beatState.length; i++) {
      var item = beatState[i];
      var on = item.el === best;
      item.el.style.pointerEvents = on ? "auto" : "none";
      if (on) item.el.removeAttribute("inert");
      else item.el.setAttribute("inert", "");
      item.el.setAttribute("aria-hidden", item.opacity < 0.2 ? "true" : "false");
    }
    beatState = [];
  }

  function layout(p, past) {
    var heroOut = range(p, 0.045, 0.12);
    setBeat(beats.hero, 1 - heroOut, -heroOut * 56, 1 + heroOut * 0.08);

    var sIn = range(p, 0.08, 0.16);
    var sOut = range(p, 0.4, 0.47);
    var sHold = clamp((p - 0.16) / (0.4 - 0.16), 0, 1);
    setBeat(
      beats.services,
      sIn * (1 - sOut),
      (1 - sIn) * 36 - sOut * 48,
      lerp(0.46, 1, sIn) + sOut * 0.06
    );
    if (priceStream) {
      priceStream.style.transform = "translate3d(0," + (-sHold * priceShift).toFixed(1) + "px,0)";
    }

    var gIn = range(p, 0.43, 0.51);
    var gOut = range(p, 0.8, 0.87);
    var gHold = clamp((p - 0.51) / (0.8 - 0.51), 0, 1);
    setBeat(
      beats.photos,
      gIn * (1 - gOut),
      (1 - gIn) * 28 - gOut * 36,
      lerp(0.5, 1, gIn)
    );
    if (photoStream) {
      photoStream.style.transform = "translate3d(" + (-gHold * galleryShift).toFixed(1) + "px,0,0)";
    }

    var wIn = range(p, 0.84, 0.93);
    setBeat(beats.why, wIn, (1 - wIn) * 42, lerp(0.62, 1, wIn));
    commitBeats();

    var links = document.querySelectorAll("nav a");
    var current = "";
    if (past > 0.2) current = "contacts";
    else if (p >= 0.84) current = "why";
    else if (p >= 0.46) current = "photos";
    else if (p >= 0.12) current = "services";
    for (var i = 0; i < links.length; i++) {
      var id = (links[i].getAttribute("href") || "").slice(1);
      if (id && id === current) links[i].setAttribute("aria-current", "true");
      else links[i].removeAttribute("aria-current");
    }
  }

  function setDock(text) {
    if (!dock || text === lastDock) return;
    dock.textContent = text;
    lastDock = text;
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var m = metrics();
    var open = smooth((m.p - 0.02) / 0.24);
    var speed = (0.45 + open * open * 3.15) * (1 - m.past * 0.7);
    spin += dt * speed;
    draw(now / 1000, open, m.past);
    layout(m.p, m.past);
    root.style.setProperty("--open", (open * (1 - Math.min(1, m.past) * 0.9)).toFixed(3));
    var pct = Math.round(open * (1 - m.past * 0.45) * 100);
    var state = pct < 18 ? "тихо" : pct < 55 ? "раскрутка" : "раскрыт";
    if (m.past > 0.35) state = "стыковка";
    setDock("вихрь " + (pct < 10 ? "0" : "") + pct + " · " + state);
    if (hint) hint.style.display = m.p < 0.04 ? "" : "none";
    var dockBar = dock && dock.parentElement;
    if (dockBar) dockBar.style.opacity = m.past > 0.22 ? "0" : "1";
    requestAnimationFrame(frame);
  }

  function scrollToAt(at) {
    var total = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: track.offsetTop + at * total, behavior: "smooth" });
  }

  if (!reduced) {
    var jumpers = document.querySelectorAll("[data-at]");
    for (var i = 0; i < jumpers.length; i++) {
      jumpers[i].addEventListener("click", function (event) {
        event.preventDefault();
        scrollToAt(parseFloat(this.getAttribute("data-at")));
      });
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("load", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    requestAnimationFrame(frame);
    var hash = location.hash;
    if (hash) {
      var link = document.querySelector('[data-at][href="' + hash + '"]');
      if (link) {
        requestAnimationFrame(function () {
          scrollToAt(parseFloat(link.getAttribute("data-at")));
        });
      }
    }
  } else if (dock) {
    dock.textContent = "вихрь · спокойно";
  }

  document.addEventListener("visibilitychange", function () {
    if (reduced) return;
    if (document.hidden) {
      running = false;
    } else if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  });
})();
