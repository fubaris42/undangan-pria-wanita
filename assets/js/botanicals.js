/* Hero garden: sinusoidal sway plus a quiet pointer and scroll-velocity
   parallax across three depth layers. Everything rests under reduced motion. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var scenes = [];
  var swayTimelines = [];
  var lenis = null;
  var active = false;
  var inView = true;
  var pointer = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var velocity = 0;
  var tickerAttached = false;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function setupScene(wrap) {
    var svg = wrap.querySelector(".botanical");
    if (!svg) return null;
    var layers = Array.prototype.slice.call(svg.querySelectorAll(".botanical__layer")).map(function (el) {
      return { el: el, depth: parseFloat(el.getAttribute("data-depth")) || 0.7, phase: Math.random() * Math.PI * 2 };
    });
    return { wrap: wrap, svg: svg, layers: layers };
  }

  function syncSway() {
    var run = active && inView && !reduceMotion.matches && !document.hidden;
    swayTimelines.forEach(function (tl) {
      if (run) tl.play();
      else tl.pause();
    });
  }

  function startSway() {
    if (!window.gsap) return;
    scenes.forEach(function (scene) {
      scene.layers.forEach(function (layer, i) {
        var amp = 0.55 * layer.depth;
        var tl = window.gsap.to(layer.el, {
          rotation: (i % 2 === 0 ? 1 : -1) * amp,
          duration: 5.4 + i * 1.15 + layer.phase * 0.25,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
          transformOrigin: "50% 100%"
        });
        swayTimelines.push(tl);
      });
    });
  }

  function tick() {
    if (!scenes.length) return;
    var running = active && inView && !reduceMotion.matches;
    if (!running) return;
    var liveVelocity = lenis && typeof lenis.velocity === "number" ? lenis.velocity : 0;
    velocity += (clamp(liveVelocity, -70, 70) - velocity) * 0.08;
    current.x += (pointer.x - current.x) * 0.055;
    current.y += (pointer.y - current.y) * 0.055;
    scenes.forEach(function (scene) {
      var skew = clamp(velocity * 0.042, -3.4, 3.4);
      scene.layers.forEach(function (layer) {
        var x = current.x * 18 * layer.depth;
        var y = current.y * 13 * layer.depth + velocity * 0.12 * layer.depth;
        window.gsap.set(layer.el, { x: x, y: y, skewX: skew * layer.depth });
      });
    });
  }

  function setActive(value) {
    active = !!value;
    syncSway();
  }

  function init(options) {
    options = options || {};
    lenis = options.lenis || null;
    if (!window.gsap || reduceMotion.matches) return;
    var wraps = document.querySelectorAll("[data-botanical-scene]");
    wraps.forEach(function (wrap) {
      var scene = setupScene(wrap);
      if (scene) scenes.push(scene);
    });
    if (!scenes.length) return;

    startSway();
    syncSway();

    window.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType === "touch") return;
        var w = window.innerWidth || 1;
        var h = window.innerHeight || 1;
        pointer.x = (event.clientX / w - 0.5) * 2;
        pointer.y = (event.clientY / h - 0.5) * 2;
      },
      { passive: true }
    );

    var hero = document.querySelector(".hero");
    if (hero && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          inView = entries[0].isIntersecting;
          syncSway();
        },
        { rootMargin: "10% 0px", threshold: 0.01 }
      );
      io.observe(hero);
    }
    document.addEventListener("visibilitychange", syncSway);

    if (!tickerAttached) {
      window.gsap.ticker.add(tick);
      tickerAttached = true;
    }
  }

  Inv.botanicals = {
    init: init,
    setActive: setActive
  };
})();
