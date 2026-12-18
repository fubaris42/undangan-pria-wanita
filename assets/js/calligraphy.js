/* Pen-drawn Diwani calligraphy. Each phrase is already inline SVG paths.
   The mask carries a broad right-to-left pen sweep (stroke-dashoffset) while
   the contour is traced in hairline, then the contour fades into pure ink. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function parts(el) {
    return {
      pen: el.querySelector(".cal__pen"),
      trace: el.querySelector(".cal__trace")
    };
  }

  function arm(el) {
    var p = parts(el);
    if (window.gsap && p.pen && p.trace) {
      window.gsap.set(p.pen, { strokeDasharray: 1, strokeDashoffset: 1 });
      window.gsap.set(p.trace, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 });
      el.classList.add("is-armed");
    }
  }

  function armAll(root) {
    (root || document).querySelectorAll(".cal").forEach(arm);
  }

  function release(el) {
    var p = parts(el);
    if (window.gsap) {
      window.gsap.set([p.pen, p.trace], { clearProps: "strokeDasharray,strokeDashoffset,opacity" });
    }
    el.classList.remove("is-armed");
  }

  function draw(el, opts) {
    opts = opts || {};
    var p = parts(el);
    if (!window.gsap || !p.pen || !p.trace) {
      if (opts.onComplete) opts.onComplete();
      return null;
    }
    if (reduceMotion.matches) {
      release(el);
      if (opts.onComplete) opts.onComplete();
      return null;
    }
    var duration = opts.duration || 2.2;
    var delay = opts.delay || 0;
    var traceOpacity = opts.traceOpacity == null ? 0.5 : opts.traceOpacity;
    var tl = window.gsap.timeline({
      delay: delay,
      defaults: { ease: "power2.inOut" },
      onComplete: function () {
        if (!opts.keepTrace) {
          window.gsap.set(p.trace, { opacity: 0 });
        }
        if (opts.onComplete) opts.onComplete();
      }
    });
    tl.set(p.trace, { opacity: traceOpacity, strokeDasharray: 1, strokeDashoffset: 1 }, 0);
    tl.set(p.pen, { strokeDasharray: 1, strokeDashoffset: 1 }, 0);
    tl.to(p.trace, { strokeDashoffset: 0, duration: duration * 0.78, ease: "power1.inOut" }, 0);
    tl.to(p.pen, { strokeDashoffset: 0, duration: duration * 0.9, ease: "power2.inOut" }, duration * 0.04);
    if (!opts.keepTrace) {
      tl.to(p.trace, { opacity: 0, duration: duration * 0.26, ease: "power1.out" }, duration * 0.78);
    }
    if (opts.paused) tl.pause();
    return tl;
  }

  Inv.calligraphy = {
    arm: arm,
    armAll: armAll,
    draw: draw,
    release: release
  };
})();
