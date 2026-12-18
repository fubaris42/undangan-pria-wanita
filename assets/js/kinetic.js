/* Kinetic layer: split typography, masked reveals, scramble decodes,
   scroll-velocity distortion, magnetic pulls, the veil transition and the
   map-tab FLIP ink. Everything here is transform/opacity driven. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap = typeof window.gsap !== "undefined";
  var hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";

  var lenis = null;
  var ready = false;
  var vel = 0;
  var velTarget = 0;
  var lastY = 0;
  var lastWeight = 600;
  var distortEls = [];
  var ghostEls = [];
  var tickerBound = false;
  var veilBusy = false;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // ------------------------------------------------------------ split chars --

  function splitChars(root) {
    if (root.getAttribute("data-split") === "true") return;
    var original = (root.textContent || "").replace(/\s+/g, " ").trim();
    if (!original) return;
    root.setAttribute("aria-label", original);

    function walk(node) {
      var children = Array.prototype.slice.call(node.childNodes);
      children.forEach(function (child) {
        if (child.nodeType === 3) {
          var text = child.nodeValue;
          if (!text) return;
          // Whitespace between block-level lines is formatting, not content;
          // wrapping it would add empty line boxes above and between lines.
          if (/^\s+$/.test(text) && node.querySelector && node.querySelector(":scope > .k-line")) {
            node.removeChild(child);
            return;
          }
          var frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              var space = document.createElement("span");
              space.className = "k-word k-word--space";
              space.setAttribute("aria-hidden", "true");
              space.textContent = " ";
              frag.appendChild(space);
              return;
            }
            var word = document.createElement("span");
            word.className = "k-word";
            Array.prototype.forEach.call(part, function (ch) {
              var c = document.createElement("span");
              c.className = "k-char";
              c.setAttribute("aria-hidden", "true");
              c.textContent = ch;
              word.appendChild(c);
            });
            frag.appendChild(word);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    }

    walk(root);
    root.setAttribute("data-split", "true");
  }

  function setupChars() {
    var roots = $all('[data-kinetic="chars"]');
    roots.forEach(function (root) {
      splitChars(root);
      var chars = $all(".k-char", root);
      if (!chars.length) return;
      if (!hasGsap) return;
      window.gsap.set(chars, { yPercent: 114 });
      if (!hasST) {
        window.gsap.to(chars, { yPercent: 0, duration: 1, stagger: 0.02, ease: "expo.out" });
        return;
      }
      window.ScrollTrigger.create({
        trigger: root,
        start: "top 88%",
        once: true,
        onEnter: function () {
          window.gsap.to(chars, {
            yPercent: 0,
            duration: 1.05,
            stagger: { each: 0.017, from: "start" },
            ease: "expo.out",
            overwrite: true
          });
        }
      });
    });
  }

  // -------------------------------------------------------------- hero intro --

  function heroIntro(tl, at) {
    if (!hasGsap || !tl) return;
    var gsap = window.gsap;
    var lines = $all(".hero__line-inner");
    var amp = $(".hero__amp");
    if (!lines.length) return;
    gsap.set(lines, { yPercent: 180, skewY: 2.6 });
    if (amp) gsap.set(amp, { yPercent: 140, opacity: 0, rotate: -10 });
    tl.to(lines, { yPercent: 0, skewY: 0, duration: 1.3, stagger: 0.1, ease: "expo.out" }, at || 0);
    if (amp) {
      tl.to(amp, { yPercent: 0, opacity: 1, rotate: 0, duration: 1.15, ease: "expo.out" }, (at || 0) + 0.12);
    }
  }

  // ---------------------------------------------------------------- scramble --

  var SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/<>+*=";

  function scramble(el) {
    if (!el || reduceMotion.matches) return;
    var target = el.getAttribute("data-scramble-text") || el.textContent || "";
    if (!target) return;
    el.setAttribute("data-scramble-text", target);
    if (el.__scrambleRaf) window.cancelAnimationFrame(el.__scrambleRaf);
    if (el.__scrambleTimer) window.clearTimeout(el.__scrambleTimer);

    var duration = 380 + target.length * 22;
    var start = window.performance && performance.now ? performance.now() : Date.now();
    var queue = target.split("").map(function (ch, i) {
      return {
        ch: ch,
        start: 0.04 + Math.random() * 0.14,
        end: 0.42 + (i / Math.max(1, target.length)) * 0.42 + Math.random() * 0.14
      };
    });

    function step(now) {
      var t = now || (window.performance && performance.now ? performance.now() : Date.now());
      var p = Math.min(1, (t - start) / duration);
      var out = "";
      for (var i = 0; i < queue.length; i += 1) {
        var q = queue[i];
        if (q.ch === " ") out += " ";
        else if (p >= q.end) out += q.ch;
        else if (p >= q.start) out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        else out += q.ch;
      }
      el.textContent = out;
      if (p < 1) {
        el.__scrambleRaf = window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
        el.__scrambleRaf = 0;
      }
    }
    step(start);
  }

  function setupScramble() {
    $all("[data-scramble]").forEach(function (el) {
      el.setAttribute("data-scramble-text", (el.textContent || "").trim());
      el.addEventListener("pointerenter", function () {
        scramble(el);
      });
      el.addEventListener("focus", function () {
        scramble(el);
      });
    });
  }

  function scrambleNav() {
    $all(".nav__label[data-scramble]").forEach(function (el, i) {
      window.setTimeout(function () {
        scramble(el);
      }, i * 70);
    });
  }

  // --------------------------------------------------------- velocity motion --

  function collectDistort() {
    distortEls = $all('.hero__names, [data-kinetic="chars"], [data-velocity-word], .covenant__kinetic');
    ghostEls = $all("[data-velocity-word]");
  }

  function setupGhosts() {
    if (!hasGsap || !hasST || reduceMotion.matches) return;
    ghostEls.forEach(function (el) {
      var section = el.closest("section") || el.parentElement;
      if (!section) return;
      window.gsap.fromTo(
        el,
        { xPercent: 12 },
        {
          xPercent: -20,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.1,
            invalidateOnRefresh: true
          }
        }
      );
    });
  }

  function setVelocity(v) {
    velTarget = clamp(v || 0, -1, 1);
  }

  function tick() {
    if (!hasGsap || reduceMotion.matches) return;
    vel += (velTarget - vel) * 0.085;
    var mag = Math.abs(vel);
    var active = mag > 0.002;

    if (active || tick.__wasActive) {
      var skew = clamp(vel * 1.5, -2.4, 2.4);
      var stretch = 1 + Math.min(0.045, mag * 0.04);
      for (var i = 0; i < distortEls.length; i += 1) {
        window.gsap.set(distortEls[i], { skewY: skew, scaleY: stretch });
      }
      var weight = 600 + Math.round(clamp(mag, 0, 1) * 100);
      if (weight !== lastWeight) {
        lastWeight = weight;
        for (var j = 0; j < distortEls.length; j += 1) {
          var el = distortEls[j];
          if (el.hasAttribute("data-velocity-word") || el.classList.contains("covenant__kinetic")) continue;
          el.style.setProperty("--kinetic-wght", String(weight));
        }
      }
      tick.__wasActive = active;
    }
  }

  // ---------------------------------------------------------------- magnetic --

  function initMagnetic() {
    if (!hasGsap || reduceMotion.matches) return;
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    var gsap = window.gsap;
    $all("[data-magnetic]").forEach(function (el) {
      if (el.__magneticBound) return;
      el.__magneticBound = true;
      el.addEventListener("pointermove", function (event) {
        if (event.pointerType === "touch") return;
        var rect = el.getBoundingClientRect();
        var dx = event.clientX - (rect.left + rect.width / 2);
        var dy = event.clientY - (rect.top + rect.height / 2);
        gsap.to(el, {
          x: clamp(dx * 0.24, -10, 10),
          y: clamp(dy * 0.3, -8, 8),
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto"
        });
      });
      el.addEventListener("pointerleave", function () {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.9,
          ease: "elastic.out(1, 0.42)",
          overwrite: "auto"
        });
      });
    });
  }

  // -------------------------------------------------------------------- veil --

  function veil(opts) {
    opts = opts || {};
    var veilEl = $("[data-veil]");
    var panels = veilEl ? $all(".veil__panel", veilEl) : [];
    var label = veilEl ? $("[data-veil-label]", veilEl) : null;

    if (!veilEl || !panels.length || !hasGsap || reduceMotion.matches) {
      if (opts.onMid) opts.onMid();
      if (opts.onDone) opts.onDone();
      return;
    }
    if (veilBusy) {
      if (opts.onMid) opts.onMid();
      if (opts.onDone) opts.onDone();
      return;
    }

    veilBusy = true;
    var gsap = window.gsap;
    var inDur = 0.48;
    var hold = 0.22;
    var labelText = opts.label || "";

    if (label) {
      label.textContent = labelText;
      gsap.set(label, { opacity: 0, y: 10 });
    }
    veilEl.classList.add("is-active");
    gsap.set(panels, { yPercent: 101, y: 0 });

    var tl = window.gsap.timeline({
      onComplete: function () {
        veilBusy = false;
        veilEl.classList.remove("is-active");
        gsap.set(panels, { yPercent: 101, y: 0 });
        if (label) gsap.set(label, { opacity: 0, y: 0 });
        if (opts.onDone) opts.onDone();
      }
    });

    tl.to(panels[0], { yPercent: 0, duration: inDur, ease: "power4.inOut" }, 0);
    tl.to(panels[1], { yPercent: 0, duration: inDur, ease: "power4.inOut" }, 0.07);
    tl.to(panels[2], { yPercent: 0, duration: inDur, ease: "power4.inOut" }, 0.14);
    if (label) {
      tl.to(label, { opacity: 1, y: 0, duration: 0.26, ease: "power2.out" }, inDur - 0.08);
    }
    tl.add(function () {
      if (opts.onMid) opts.onMid();
    }, inDur + hold);
    if (label) {
      tl.to(label, { opacity: 0, y: -8, duration: 0.18, ease: "power1.in" }, inDur + hold + 0.02);
    }
    tl.to(panels[2], { yPercent: -101, duration: inDur, ease: "power4.inOut" }, inDur + hold + 0.14);
    tl.to(panels[1], { yPercent: -101, duration: inDur, ease: "power4.inOut" }, inDur + hold + 0.21);
    tl.to(panels[0], { yPercent: -101, duration: inDur, ease: "power4.inOut" }, inDur + hold + 0.28);
  }

  // --------------------------------------------------------------- map ink ---

  function positionMapInk(animate) {
    var wrap = $(".acara__map-tabs");
    var ink = $("[data-map-ink]");
    var tab = wrap ? $(".map-tab.is-active", wrap) : null;
    if (!wrap || !ink || !tab) return;
    var wrapRect = wrap.getBoundingClientRect();
    var tabRect = tab.getBoundingClientRect();
    if (!tabRect.width) return;
    var x = tabRect.left - wrapRect.left - wrap.clientLeft;
    ink.style.width = tabRect.width + "px";
    if (animate && hasGsap && !reduceMotion.matches) {
      window.gsap.to(ink, { x: x, duration: 0.52, ease: "power4.out", overwrite: "auto" });
    } else if (hasGsap) {
      window.gsap.set(ink, { x: x });
    } else {
      ink.style.transform = "translateX(" + x + "px)";
    }
  }

  // -------------------------------------------------------------------- init --

  function init(options) {
    options = options || {};
    lenis = options.lenis || null;
    if (ready) return;
    ready = true;

    if (!hasGsap) {
      document.documentElement.classList.add("kinetic-ready");
      setupScramble();
      positionMapInk(false);
      window.addEventListener("resize", function () {
        positionMapInk(false);
      });
      return;
    }

    collectDistort();
    var veilPanels = $all(".veil__panel");
    if (veilPanels.length) window.gsap.set(veilPanels, { yPercent: 101, y: 0 });
    if (!reduceMotion.matches) {
      setupChars();
      setupScramble();
      setupGhosts();
      initMagnetic();
    }

    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", function (event) {
        if (event && typeof event.velocity === "number") {
          setVelocity(event.velocity / 55);
        }
      });
    } else {
      window.addEventListener(
        "scroll",
        function () {
          var y = window.scrollY || 0;
          var dv = (y - lastY) / 90;
          lastY = y;
          setVelocity(dv);
        },
        { passive: true }
      );
    }

    if (!reduceMotion.matches && !tickerBound) {
      window.gsap.ticker.add(function () {
        if (!lenis) {
          velTarget += (0 - velTarget) * 0.1;
        }
        tick();
      });
      tickerBound = true;
    }

    positionMapInk(false);
    window.addEventListener("resize", function () {
      positionMapInk(false);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        positionMapInk(false);
        if (hasST) window.ScrollTrigger.refresh();
      });
    }
    if (hasST) {
      window.addEventListener("load", function () {
        positionMapInk(false);
      });
    }
  }

  Inv.kinetic = {
    init: init,
    heroIntro: heroIntro,
    scramble: scramble,
    scrambleNav: scrambleNav,
    setVelocity: setVelocity,
    veil: veil,
    positionMapInk: positionMapInk,
    initMagnetic: initMagnetic
  };
})();
