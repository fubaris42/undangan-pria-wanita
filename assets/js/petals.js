/* A jasmine constellation inside the hero arch. Petals drift, lean away from
   the pointer, and are tied to their neighbours by hairline threads. Holding
   the pointer draws them close; a click sends a soft pulse through the field.
   The canvas sleeps off-screen, in a hidden tab, and under reduced motion. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var canvas = null;
  var ctx = null;
  var host = null;
  var particles = [];
  var pulses = [];
  var width = 0;
  var height = 0;
  var dpr = 1;
  var active = false;
  var inView = true;
  var ready = false;
  var tickerBound = false;
  var pointer = { x: -9999, y: -9999, inside: false, down: false };
  var fillColor = "#7E9585";
  var strokeColor = "#4F6557";
  var threadColor = "79, 101, 87";
  var lastTime = 0;
  var lastScroll = 0;
  var flow = 0;
  var lenis = null;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function readTokens() {
    var styles = window.getComputedStyle(document.documentElement);
    var soft = styles.getPropertyValue("--color-sage-soft").trim();
    var sage = styles.getPropertyValue("--color-sage").trim();
    if (soft) fillColor = soft;
    if (sage) strokeColor = sage;
  }

  function spawn(initial) {
    return {
      x: rand(0, width),
      y: initial ? rand(0, height) : rand(-160, -10),
      vx: rand(-9, 9),
      vy: rand(10, 24),
      size: rand(2.6, 6.8),
      rot: rand(0, Math.PI * 2),
      spin: rand(-0.6, 0.6),
      sway: rand(0, Math.PI * 2),
      swaySpeed: rand(0.45, 1.05),
      alpha: rand(0.16, 0.46)
    };
  }

  function targetCount() {
    if (width < 520) return 15;
    if (width < 900) return 19;
    return 24;
  }

  function measure() {
    if (!canvas || !host) return;
    var rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    dpr = Math.min(width < 600 ? 1.5 : 2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var wanted = targetCount();
    while (particles.length < wanted) particles.push(spawn(true));
    if (particles.length > wanted) particles.length = wanted;
  }

  function pulse(x, y) {
    if (!ready || reduceMotion.matches) return;
    pulses.push({ x: x, y: y, r: 4, life: 1 });
    if (pulses.length > 3) pulses.shift();
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var dx = p.x - x;
      var dy = p.y - y;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      if (dist < 190) {
        var force = (1 - dist / 190) * 150;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }
    }
  }

  function drawThreads() {
    var link = width < 600 ? 92 : 124;
    ctx.lineWidth = 0.55;
    for (var i = 0; i < particles.length; i++) {
      var a = particles[i];
      for (var j = i + 1; j < particles.length; j++) {
        var b = particles[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > link) continue;
        var strength = (1 - dist / link) * 0.16;
        ctx.strokeStyle = "rgba(" + threadColor + "," + strength.toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  function drawPulses(t) {
    for (var i = pulses.length - 1; i >= 0; i--) {
      var pulseState = pulses[i];
      pulseState.r += 2.6;
      pulseState.life -= 0.022;
      if (pulseState.life <= 0) {
        pulses.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = pulseState.life * 0.24;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(pulseState.x, pulseState.y, pulseState.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function draw(now) {
    if (!ready || !active || !inView || document.hidden) return;
    var delta = Math.min(2.4, Math.max(0.2, (now - lastTime) / 16.667 || 1));
    lastTime = now;
    var t = now / 1000;
    ctx.clearRect(0, 0, width, height);

    var liveVelocity = lenis && typeof lenis.velocity === "number" ? lenis.velocity : 0;
    if (!lenis) {
      var y = window.scrollY || 0;
      liveVelocity = (y - lastScroll) * 0.6;
      lastScroll = y;
    }
    flow += (Math.max(-70, Math.min(70, liveVelocity)) - flow) * 0.06;

    drawThreads();

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.sway += p.swaySpeed * 0.016 * delta;
      var ax = Math.sin(p.sway) * 7 + flow * 0.035;
      var ay = Math.cos(p.sway * 0.7) * 2;
      var vx = p.vx + ax;
      var vy = p.vy + ay;

      if (pointer.inside) {
        var dx = p.x - pointer.x;
        var dy = p.y - pointer.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var reach = pointer.down ? 210 : 118;
        if (dist < reach && dist > 0.5) {
          var pull = pointer.down ? -34 : 46;
          var push = (1 - dist / reach) * pull;
          vx += (dx / dist) * push;
          vy += (dy / dist) * push;
        }
      }

      p.x += vx * 0.016 * delta;
      p.y += vy * 0.016 * delta;
      p.rot += p.spin * 0.016 * delta + flow * 0.00012;

      if (p.y > height + 18) {
        p.x = rand(0, width);
        p.y = rand(-60, -12);
        p.vx = rand(-9, 9);
      }
      if (p.x < -24) p.x = width + 20;
      if (p.x > width + 24) p.x = -20;

      var breathe = 0.82 + 0.18 * Math.sin(t * 0.7 + p.sway);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha * breathe;
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.quadraticCurveTo(p.size * 0.95, -p.size * 0.15, 0, p.size);
      ctx.quadraticCurveTo(-p.size * 0.95, -p.size * 0.15, 0, -p.size);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawPulses(t);
  }

  function setActive(value) {
    active = !!value;
    if (active && ready) measure();
  }

  function init(options) {
    options = options || {};
    if (!window.gsap || reduceMotion.matches) return;
    lenis = options.lenis || null;
    canvas = document.querySelector("[data-petals]");
    host = document.querySelector(".hero__garden") || document.querySelector(".hero__visual");
    if (!canvas || !host || !canvas.getContext) return;
    ctx = canvas.getContext("2d");
    if (!ctx) return;
    readTokens();
    ready = true;
    measure();

    var hero = document.querySelector(".hero");
    if (hero) {
      window.addEventListener(
        "pointermove",
        function (event) {
          if (event.pointerType === "touch") {
            pointer.inside = false;
            pointer.down = false;
            return;
          }
          var rect = canvas.getBoundingClientRect();
          pointer.x = event.clientX - rect.left;
          pointer.y = event.clientY - rect.top;
          pointer.inside = pointer.x > -40 && pointer.x < rect.width + 40 && pointer.y > -40 && pointer.y < rect.height + 40;
        },
        { passive: true }
      );
      window.addEventListener("pointerup", function () {
        pointer.down = false;
      });
      window.addEventListener("pointerleave", function () {
        pointer.inside = false;
        pointer.down = false;
      });
      hero.addEventListener(
        "pointerdown",
        function (event) {
          if (event.pointerType === "touch" || event.button !== 0) return;
          if (event.target.closest && event.target.closest("a, button, input, textarea, select, label")) return;
          var rect = canvas.getBoundingClientRect();
          var x = event.clientX - rect.left;
          var y = event.clientY - rect.top;
          if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
          pointer.down = true;
          pulse(x, y);
        },
        { passive: true }
      );
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(
          function (entries) {
            inView = entries[0].isIntersecting;
          },
          { rootMargin: "8% 0px", threshold: 0.01 }
        );
        io.observe(hero);
      }
    }
    window.addEventListener("resize", measure, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }
    if (!tickerBound) {
      window.gsap.ticker.add(draw);
      tickerBound = true;
    }
  }

  Inv.petals = {
    init: init,
    setActive: setActive,
    pulse: pulse
  };
})();
