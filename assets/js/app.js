/* Orchestration: content binding, guest link greeting, threshold veil,
   Lenis + GSAP scroll choreography, scene tone switching for the WebGL field,
   horizontal "Tiga Doa" chapter, Google Maps tabs, calendar export,
   copy-to-clipboard and the magnetic cursor. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var cfg = Inv.config || {};
  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap = typeof window.gsap !== "undefined";
  var hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== "undefined";
  if (hasScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

  var lenis = null;
  var opened = false;
  var opening = false;
  var pageStarted = false;
  var thresholdTl = null;

  var nav = null;
  var navToggle = null;
  var navPanel = null;
  var progressBar = null;
  var threshold = null;
  var openBtn = null;
  var hero = null;
  var heroCal = null;

  var scenes = [];
  var activeSceneKey = "";

  var menuOpen = false;
  var forceOpened = false;
  var sessionOpened = false;
  try {
    forceOpened = new URLSearchParams(window.location.search).has("opened");
  } catch (err) {
    forceOpened = false;
  }
  try {
    sessionOpened = window.sessionStorage.getItem("sakan-opened") === "1";
  } catch (err) {
    sessionOpened = false;
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  // ----------------------------------------------------------- content bind --

  function getPath(obj, path) {
    return String(path)
      .split(".")
      .reduce(function (acc, key) {
        return acc == null ? undefined : acc[key];
      }, obj);
  }

  function resolveEventLinks() {
    if (!cfg.events) return;
    Object.keys(cfg.events).forEach(function (key) {
      var ev = cfg.events[key];
      if (!ev || ev.directionsUrl) return;
      var query = ev.mapQuery || [ev.venue, ev.address].filter(Boolean).join(", ");
      ev.directionsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
      ev.embedUrl = ev.mapEmbedUrl || "https://www.google.com/maps?q=" + encodeURIComponent(query) + "&z=16&hl=id&output=embed";
    });
  }

  function applyContent() {
    if (!cfg) return;
    resolveEventLinks();

    $all("[data-bind]").forEach(function (el) {
      var value = getPath(cfg, el.getAttribute("data-bind"));
      if (value == null || typeof value === "object") return;
      el.textContent = String(value);
    });

    $all("[data-bind-attr]").forEach(function (el) {
      el.getAttribute("data-bind-attr")
        .split(";")
        .forEach(function (pair) {
          var bits = pair.split(":");
          if (bits.length !== 2) return;
          var value = getPath(cfg, bits[1].trim());
          if (value == null || typeof value === "object") return;
          el.setAttribute(bits[0].trim(), String(value));
        });
    });

    $all("[data-bind-href]").forEach(function (el) {
      var value = getPath(cfg, el.getAttribute("data-bind-href"));
      if (typeof value === "string" && value) el.setAttribute("href", value);
    });

    if (cfg.couple) {
      if (cfg.couple.title) {
        document.title = cfg.couple.title;
        var ogTitle = $('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute("content", cfg.couple.title);
      }
      if (cfg.couple.metaDescription) {
        var meta = $('meta[name="description"]');
        if (meta) meta.setAttribute("content", cfg.couple.metaDescription);
        var ogDesc = $('meta[property="og:description"]');
        if (ogDesc) ogDesc.setAttribute("content", cfg.couple.metaDescription);
      }
      if (threshold && cfg.couple.groom && cfg.couple.bride) {
        threshold.setAttribute("aria-label", "Undangan pernikahan " + cfg.couple.groom.short + " dan " + cfg.couple.bride.short);
      }
    }
  }

  // Guest personalisation: editable link query, e.g. ?kepada=Bapak%20Budi
  function applyGuest() {
    var guest = "";
    try {
      var params = new URLSearchParams(window.location.search);
      guest = (params.get("kepada") || params.get("to") || params.get("nama") || params.get("untuk") || "").trim();
    } catch (err) {
      guest = "";
    }
    // Collapse whitespace and cap the length so a long query cannot break the layout.
    guest = guest.replace(/\s+/g, " ").slice(0, 80);
    var fallback = (cfg.guest && cfg.guest.fallback) || "Bapak/Ibu/Saudara/i";
    $all("[data-guest-name]").forEach(function (el) {
      el.textContent = guest || fallback;
    });
    doc.classList.toggle("has-guest", !!guest);
  }

  // ------------------------------------------------------------- navigation --

  function collectScenes() {
    scenes = $all("[data-scene]");
  }

  function updateScene() {
    if (!scenes.length) return;
    var vh = window.innerHeight || 1;
    var mid = vh * 0.5;
    var active = scenes[0];
    for (var i = 0; i < scenes.length; i += 1) {
      var r = scenes[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        active = scenes[i];
        break;
      }
    }
    var index = parseInt(active.getAttribute("data-scene"), 10) - 1;
    if (isNaN(index) || index < 0) index = 0;
    var dark = active.getAttribute("data-tone") === "dark";
    if (Inv.field && Inv.field.setTone) Inv.field.setTone(dark, index, scenes.length);
    doc.classList.toggle("is-deep", dark);

    var key = (active.id || String(index)) + "|" + (dark ? "1" : "0") + "|" + index;
    if (key === activeSceneKey) return;
    activeSceneKey = key;

    var now = $("[data-scene-now]");
    if (now) now.textContent = pad2(index + 1);
    var tag = $("[data-scene-tag]");
    if (tag) tag.textContent = pad2(index + 1) + " — " + (active.getAttribute("data-scene-name") || "");
    $all(".nav__link, .nav__panel-link").forEach(function (link) {
      var href = link.getAttribute("href") || "";
      link.classList.toggle("is-current", href === "#" + active.id);
    });
  }

  var chromeRaf = 0;
  var pendingY = null;

  function scheduleChrome(y) {
    pendingY = typeof y === "number" ? y : null;
    if (chromeRaf) return;
    chromeRaf = window.requestAnimationFrame(function () {
      chromeRaf = 0;
      var limit = Math.max(0, doc.scrollHeight - window.innerHeight);
      updateChrome(pendingY != null ? pendingY : window.scrollY || 0, limit);
      pendingY = null;
    });
  }

  function updateChrome(y, limit) {
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (progressBar) {
      var p = limit > 0 ? Math.max(0, Math.min(1, y / limit)) : 0;
      progressBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    if (Inv.field && Inv.field.setScroll) Inv.field.setScroll(limit > 0 ? y / limit : 0);
    updateScene();
  }

  function setMenu(open) {
    if (!navPanel || !navToggle) return;
    menuOpen = !!open;
    navPanel.hidden = !menuOpen;
    navToggle.setAttribute("aria-expanded", menuOpen ? "true" : "false");
    navToggle.textContent = menuOpen ? "Tutup" : "Menu";
    if (nav) nav.classList.toggle("is-menu-open", menuOpen);
  }

  function initNav() {
    nav = $("[data-nav]");
    navToggle = $("[data-nav-toggle]");
    navPanel = $("[data-nav-panel]");
    progressBar = $("[data-progress]");
    if (!nav) return;

    if (navToggle && navPanel) {
      navToggle.addEventListener("click", function () {
        setMenu(!menuOpen);
      });
      navPanel.addEventListener("click", function (event) {
        if (event.target.closest("a")) setMenu(false);
      });
      document.addEventListener("click", function (event) {
        if (menuOpen && !event.target.closest("[data-nav]")) setMenu(false);
      });
      window.addEventListener("resize", function () {
        if (menuOpen && window.innerWidth > 960) setMenu(false);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen) {
        setMenu(false);
        if (navToggle) navToggle.focus();
      }
    });
  }

  function initLenis() {
    if (!hasGsap || reduceMotion.matches || typeof window.Lenis !== "function") return;
    lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      autoRaf: false
    });
    lenis.on("scroll", function (event) {
      if (hasScrollTrigger) window.ScrollTrigger.update();
      scheduleChrome(event && typeof event.scroll === "number" ? event.scroll : undefined);
    });
    window.gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    window.gsap.ticker.lagSmoothing(0);
    if (!opened) lenis.stop();
  }

  function jumpTo(target, top) {
    if (lenis && opened) {
      if (top) lenis.scrollTo(0, { immediate: true, force: true });
      else lenis.scrollTo(target, { offset: 0, immediate: true, force: true });
    } else if (top) {
      window.scrollTo(0, 0);
    } else {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
    if (hasScrollTrigger) window.ScrollTrigger.update();
    var limit = Math.max(0, doc.scrollHeight - window.innerHeight);
    updateChrome(window.scrollY || 0, limit);
  }

  function sceneLabelFor(target) {
    var sceneEl = target && target.closest ? target.closest("[data-scene]") : null;
    if (!sceneEl) return "";
    var num = sceneEl.getAttribute("data-scene") || "01";
    var name = sceneEl.getAttribute("data-scene-name") || "";
    return num + (name ? " — " + name : "");
  }

  function initAnchors() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      if (link.classList.contains("skip-link")) return;
      var href = link.getAttribute("href");
      if (!href || href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      if (menuOpen) setMenu(false);
      var top = href === "#hero" || link.hasAttribute("data-top");
      var canVeil = opened && hasGsap && !reduceMotion.matches && Inv.kinetic && Inv.kinetic.veil && !doc.classList.contains("is-opening");

      if (!canVeil) {
        jumpTo(target, top);
        if (top && hero) {
          window.setTimeout(
            function () {
              hero.focus({ preventScroll: true });
            },
            reduceMotion.matches ? 0 : 450
          );
        }
        return;
      }

      var label = sceneLabelFor(target);
      Inv.kinetic.veil({
        label: label,
        onMid: function () {
          jumpTo(target, top);
          if (top && hero) hero.focus({ preventScroll: true });
        },
        onDone: function () {
          if (top && hero) hero.focus({ preventScroll: true });
        }
      });
    });
  }

  // -------------------------------------------------------------- threshold --

  function enableThresholdButton() {
    if (!openBtn) return;
    openBtn.disabled = false;
    openBtn.classList.add("is-ready");
  }

  function setupThreshold() {
    threshold = $("[data-threshold]");
    openBtn = $("[data-open-invitation]");
    if (!threshold || !openBtn) return;
    var counter = $("[data-threshold-count]", threshold);
    var bar = $("[data-threshold-bar]", threshold);
    var cal = $(".cal", threshold);
    openBtn.addEventListener("click", openInvitation);

    if (!hasGsap) {
      if (counter) counter.textContent = "100";
      if (bar) bar.style.transform = "scaleX(1)";
      enableThresholdButton();
      return;
    }
    if (reduceMotion.matches) {
      if (counter) counter.textContent = "100";
      if (bar) window.gsap.set(bar, { scaleX: 1 });
      if (cal && Inv.calligraphy) Inv.calligraphy.release(cal);
      enableThresholdButton();
      return;
    }

    var gsap = window.gsap;
    var top = $(".threshold__top", threshold);
    var center = $(".threshold__center", threshold);
    var names = $(".threshold__names", threshold);
    var action = $(".threshold__action", threshold);
    if (top) gsap.set(top, { opacity: 0, y: -14 });
    if (center) gsap.set(center, { opacity: 0, y: 22, scale: 0.975 });
    if (names) gsap.set(names, { opacity: 0, y: 26 });
    if (action) gsap.set(action, { opacity: 0, y: 16 });

    if (Inv.calligraphy && cal) Inv.calligraphy.arm(cal);
    if (bar) gsap.set(bar, { scaleX: 0 });
    openBtn.disabled = true;

    var count = { value: 0 };
    var duration = 2.45;
    thresholdTl = gsap.timeline({
      onComplete: function () {
        // Drop the transform so the mobile counter can anchor to the bottom bar.
        if (action) gsap.set(action, { clearProps: "transform" });
        enableThresholdButton();
      }
    });
    if (top) thresholdTl.to(top, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.05);
    if (center) thresholdTl.to(center, { opacity: 1, y: 0, scale: 1, duration: 1.05, ease: "expo.out" }, 0.1);
    if (names) thresholdTl.to(names, { opacity: 1, y: 0, duration: 0.95, ease: "expo.out" }, 0.32);
    if (action) thresholdTl.to(action, { opacity: 1, y: 0, duration: 0.85, ease: "expo.out" }, 0.48);
    if (counter) {
      thresholdTl.to(
        count,
        {
          value: 100,
          duration: duration,
          ease: "power1.inOut",
          onUpdate: function () {
            counter.textContent = String(Math.round(count.value));
          }
        },
        0
      );
    }
    if (bar) thresholdTl.to(bar, { scaleX: 1, duration: duration, ease: "power1.inOut" }, 0);
    if (Inv.calligraphy && cal) {
      var draw = Inv.calligraphy.draw(cal, { duration: duration, delay: 0 });
      if (draw) thresholdTl.add(draw, 0.12);
    }
  }

  function setPageInert(on) {
    $all("main, [data-nav], .footer, [data-hud]").forEach(function (el) {
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }

  function hideThreshold() {
    if (!threshold) return;
    threshold.hidden = true;
    threshold.setAttribute("aria-hidden", "true");
  }

  function finishThreshold() {
    hideThreshold();
    setPageInert(false);
    doc.classList.remove("is-locked", "is-opening");
    if (Inv.field) Inv.field.setActive(true);
    if (hero) hero.focus({ preventScroll: true });
  }

  function openInvitation() {
    if (opening || opened) return;
    if (openBtn && openBtn.disabled) return;
    opening = true;
    opened = true;
    try {
      window.sessionStorage.setItem("sakan-opened", "1");
    } catch (err) {
      /* storage is optional */
    }
    if (Inv.audio) Inv.audio.start();
    if (lenis) lenis.start();

    if (!hasGsap || reduceMotion.matches || !Inv.kinetic || !Inv.kinetic.veil) {
      opening = false;
      finishThreshold();
      startPage(false, 0);
      return;
    }

    doc.classList.add("is-opening");
    var label = "Undangan";
    if (cfg.couple && cfg.couple.groom && cfg.couple.bride) {
      label = cfg.couple.groom.short + " & " + cfg.couple.bride.short + (cfg.couple.dateLabel ? " — " + cfg.couple.dateLabel : "");
    }
    Inv.kinetic.veil({
      label: label,
      onMid: function () {
        opening = false;
        finishThreshold();
        startPage(true, 0.24);
      },
      onDone: function () {
        opening = false;
      }
    });
  }

  // ---------------------------------------------------------- page entrance --

  function setAmbientActive(value) {
    if (Inv.botanicals) Inv.botanicals.setActive(value);
    if (Inv.petals) Inv.petals.setActive(value);
  }

  function startPage(entrance, delay) {
    if (pageStarted) return;
    pageStarted = true;
    doc.classList.remove("is-locked");
    if (Inv.field) Inv.field.setActive(true);
    if (!hasGsap || reduceMotion.matches || !entrance) {
      if (heroCal && Inv.calligraphy && reduceMotion.matches) Inv.calligraphy.release(heroCal);
      setAmbientActive(!reduceMotion.matches);
      if (hasScrollTrigger) window.ScrollTrigger.refresh();
      return;
    }
    var gsap = window.gsap;
    var tl = gsap.timeline({ delay: delay || 0 });
    var visual = $(".hero__visual");
    var kicker = $(".hero__kicker");
    var lede = $all(".hero__lede, .hero__actions");
    var rosette = $(".hero__rosette");
    var date = $(".hero__date");

    if (kicker) {
      tl.fromTo(kicker, { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.85, ease: "power3.out" }, 0.08);
    }
    if (heroCal) {
      tl.fromTo(heroCal, { clipPath: "inset(0 0 100% 0)", opacity: 0.4 }, { clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 1.1, ease: "expo.out" }, 0.05);
      tl.fromTo(heroCal, { scale: 1.08 }, { scale: 1, duration: 1.5, ease: "expo.out" }, 0.09);
    }
    if (visual) {
      tl.fromTo(
        visual,
        { clipPath: "inset(5% 0 95% 0)", opacity: 0, scale: 0.965 },
        { clipPath: "inset(0% 0 0% 0)", opacity: 1, scale: 1, duration: 1.4, ease: "expo.out" },
        0.06
      );
    }
    if (rosette) {
      tl.fromTo(rosette, { scale: 0.82, opacity: 0, rotation: -7 }, { scale: 1, opacity: 0.09, rotation: 0, duration: 1.6, ease: "expo.out" }, 0.12);
    }
    if (heroCal && Inv.calligraphy) {
      var draw = Inv.calligraphy.draw(heroCal, { duration: 2.15, delay: 0 });
      if (draw) tl.add(draw, 0.16);
    }
    if (Inv.kinetic && Inv.kinetic.heroIntro) {
      Inv.kinetic.heroIntro(tl, 0.2);
    } else {
      var line = $(".hero__line-inner");
      if (line) tl.fromTo(line, { yPercent: 118, skewY: 3 }, { yPercent: 0, skewY: 0, duration: 1.25, ease: "expo.out" }, 0.2);
    }
    if (lede.length) {
      tl.fromTo(lede, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.11, ease: "power4.out" }, 0.62);
    }
    if (date) {
      tl.fromTo(date, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" }, 0.92);
    }
    if (nav) {
      tl.fromTo(nav, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.7, ease: "power4.out" }, 0.05);
    }
    if (Inv.kinetic && Inv.kinetic.scrambleNav) {
      tl.add(function () {
        Inv.kinetic.scrambleNav();
      }, 0.6);
    }
    setAmbientActive(true);
  }

  // ---------------------------------------------------------- scroll moments --

  function splitOathWords(root) {
    $all(".oath__word", root).forEach(function (word) {
      if (word.getAttribute("data-split") === "true") return;
      var text = (word.textContent || "").trim();
      if (!text) return;
      word.setAttribute("aria-label", text);
      word.textContent = "";
      var frag = document.createDocumentFragment();
      Array.prototype.forEach.call(text, function (ch) {
        if (ch === " ") {
          frag.appendChild(document.createTextNode(" "));
          return;
        }
        var span = document.createElement("span");
        span.className = "oath__letter";
        span.setAttribute("aria-hidden", "true");
        span.textContent = ch;
        frag.appendChild(span);
      });
      word.appendChild(frag);
      word.setAttribute("data-split", "true");
    });
  }

  function initScrollChoreography() {
    if (!hasScrollTrigger) return;
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;
    if (typeof ST.config === "function") ST.config({ ignoreMobileResize: true });

    var centerCal = $(".mempelai__center .cal");
    if (centerCal && Inv.calligraphy && !reduceMotion.matches) {
      Inv.calligraphy.arm(centerCal);
      ST.create({
        trigger: centerCal,
        start: "top 82%",
        once: true,
        onEnter: function () {
          Inv.calligraphy.draw(centerCal, { duration: 2.2, delay: 0.05 });
        }
      });
    }

    var footerCal = $(".footer .cal");
    if (footerCal && Inv.calligraphy && !reduceMotion.matches) {
      Inv.calligraphy.arm(footerCal);
      ST.create({
        trigger: footerCal,
        start: "top 86%",
        once: true,
        onEnter: function () {
          Inv.calligraphy.draw(footerCal, { duration: 2.3, delay: 0.05 });
        }
      });
    }

    var reveals = $all("[data-reveal]");
    if (reveals.length && !reduceMotion.matches) {
      ST.batch(reveals, {
        start: "top 86%",
        once: true,
        onEnter: function (batch) {
          gsap.fromTo(batch, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, ease: "power3.out", overwrite: true });
        }
      });
    }

    var wipes = $all("[data-wipe]");
    if (wipes.length && !reduceMotion.matches) {
      wipes.forEach(function (el) {
        gsap.fromTo(
          el,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            duration: 1.15,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true }
          }
        );
      });
    }

    if (typeof gsap.matchMedia === "function") {
      var mm = gsap.matchMedia();

      mm.add("(min-width: 60.01rem) and (prefers-reduced-motion: no-preference)", function () {
        var section = $(".covenant");
        if (!section) return;
        var stems = $all(".vine__stem", section);
        var leaves = $all(".vine__leaf", section);
        var lines = $all(".stanza__line span", section);
        var pens = $all(".cal__pen", section);
        var traces = $all(".cal__trace", section);
        var translation = $(".covenant__translation", section);
        var caption = $(".covenant__stanza figcaption", section);
        var word = $("[data-covenant-word]", section);
        var bar = $("[data-covenant-bar]", section);
        if (!pens.length) return;

        $all(".cal", section).forEach(function (el) {
          if (Inv.calligraphy) Inv.calligraphy.arm(el);
        });
        gsap.set(stems, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(leaves, { opacity: 0 });
        gsap.set(lines, { yPercent: 112 });
        gsap.set(traces, { opacity: 0.45, strokeDasharray: 1, strokeDashoffset: 1 });
        if (caption) gsap.set(caption, { opacity: 0 });
        if (bar) gsap.set(bar, { scaleX: 0 });
        if (word) gsap.set(word, { xPercent: 8 });

        var tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=155%",
            pin: true,
            scrub: 1.2,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });
        tl.to(stems, { strokeDashoffset: 0, duration: 1 }, 0);
        tl.to(leaves, { opacity: 1, duration: 0.04, stagger: { each: 0.022, from: "start" } }, 0.02);
        tl.to(pens, { strokeDashoffset: 0, duration: 0.66, ease: "power1.inOut" }, 0.1);
        tl.to(traces, { strokeDashoffset: 0, duration: 0.54, ease: "power1.inOut" }, 0.1);
        tl.to(traces, { opacity: 0, duration: 0.12, ease: "power1.out" }, 0.72);
        tl.to(lines, { yPercent: 0, duration: 0.16, stagger: 0.11, ease: "power2.out" }, 0.26);
        if (translation) {
          tl.fromTo(translation, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.62);
        }
        if (caption) {
          tl.to(caption, { opacity: 1, duration: 0.16, ease: "power2.out" }, 0.64);
        }
        if (bar) {
          tl.to(bar, { scaleX: 1, duration: 0.42, ease: "none" }, 0.56);
        }
        if (word) {
          tl.to(word, { xPercent: -26, duration: 1, ease: "none" }, 0);
        }
        return function () {
          /* gsap.matchMedia reverts every inline property set inside this context */
        };
      });

      mm.add("(min-width: 60.01rem) and (prefers-reduced-motion: no-preference)", function () {
        var oaths = $(".oaths");
        if (!oaths) return;
        var stage = $(".oaths__stage", oaths);
        var track = $("[data-oaths-track]", oaths);
        if (!stage || !track) return;

        oaths.classList.add("is-horizontal");
        splitOathWords(oaths);
        var progress = $("[data-oaths-progress]", oaths);
        if (progress) gsap.set(progress, { scaleX: 0 });

        var panels = $all(".oath", oaths);
        panels.forEach(function (panel) {
          var cal = $(".oath__cal .cal", panel);
          if (!cal || !Inv.calligraphy) return;
          Inv.calligraphy.arm(cal);
          gsap.set($all(".cal__pen", cal), { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.set($all(".cal__trace", cal), { opacity: 0.42, strokeDasharray: 1, strokeDashoffset: 1 });
        });

        function distance() {
          return Math.max(0, track.scrollWidth - stage.clientWidth);
        }

        var scrollTween = gsap.to(track, {
          x: function () {
            return -distance();
          },
          ease: "none",
          scrollTrigger: {
            trigger: oaths,
            start: "top top",
            end: function () {
              return "+=" + (distance() + window.innerHeight * 0.45);
            },
            pin: true,
            scrub: 1.1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: function (self) {
              if (progress) gsap.set(progress, { scaleX: self.progress });
            }
          }
        });

        panels.forEach(function (panel) {
          var letters = $all(".oath__letter", panel);
          if (letters.length) {
            gsap.from(letters, {
              yPercent: function (i) {
                return (i % 2 === 0 ? -1 : 1) * (32 + (i % 4) * 10);
              },
              rotation: function (i) {
                return (i % 2 === 0 ? -1 : 1) * (4 + (i % 3) * 2);
              },
              ease: "elastic.out(1, 0.72)",
              duration: 1,
              stagger: 0.025,
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scrollTween,
                start: "left 96%",
                end: "left 52%",
                scrub: 0.7,
                invalidateOnRefresh: true
              }
            });
          }

          var cal = $(".oath__cal .cal", panel);
          if (cal && Inv.calligraphy) {
            var calPens = $all(".cal__pen", cal);
            var calTraces = $all(".cal__trace", cal);
            var calTl = gsap.timeline({
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scrollTween,
                start: "left 94%",
                end: "left 48%",
                scrub: 1,
                invalidateOnRefresh: true
              }
            });
            calTl.to(calPens, { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, 0);
            calTl.to(calTraces, { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" }, 0);
            calTl.to(calTraces, { opacity: 0, duration: 0.25, ease: "power1.out" }, 0.75);
          }

          var meaning = $(".oath__meaning", panel);
          if (meaning) {
            gsap.from(meaning, {
              opacity: 0,
              y: 16,
              ease: "power2.out",
              duration: 0.6,
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scrollTween,
                start: "left 78%",
                end: "left 56%",
                scrub: 0.8,
                invalidateOnRefresh: true
              }
            });
          }
        });

        var coda = $(".oath--coda", oaths);
        if (coda) {
          var codaLine = $(".oath__coda-line", coda);
          var codaCredit = $(".oath__credit", coda);
          if (codaLine) {
            gsap.from(codaLine, {
              opacity: 0,
              y: 36,
              ease: "power3.out",
              duration: 0.8,
              scrollTrigger: {
                trigger: coda,
                containerAnimation: scrollTween,
                start: "left 80%",
                end: "left 48%",
                scrub: 0.8,
                invalidateOnRefresh: true
              }
            });
          }
          if (codaCredit) {
            gsap.from(codaCredit, {
              opacity: 0,
              ease: "power2.out",
              duration: 0.6,
              scrollTrigger: {
                trigger: coda,
                containerAnimation: scrollTween,
                start: "left 70%",
                end: "left 44%",
                scrub: 0.8,
                invalidateOnRefresh: true
              }
            });
          }
        }

        return function () {
          oaths.classList.remove("is-horizontal");
        };
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ST.refresh();
      });
    }
    window.addEventListener("load", function () {
      ST.refresh();
    });
  }

  // ----------------------------------------------------------- calendar .ics --

  function utcStamp(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return null;
    return (
      date.getUTCFullYear() +
      pad2(date.getUTCMonth() + 1) +
      pad2(date.getUTCDate()) +
      "T" +
      pad2(date.getUTCHours()) +
      pad2(date.getUTCMinutes()) +
      pad2(date.getUTCSeconds()) +
      "Z"
    );
  }

  function escapeIcs(value) {
    return String(value)
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function foldLine(line) {
    if (line.length <= 73) return line;
    var out = [line.slice(0, 73)];
    var rest = line.slice(73);
    while (rest.length > 72) {
      out.push(" " + rest.slice(0, 72));
      rest = rest.slice(72);
    }
    if (rest.length) out.push(" " + rest);
    return out.join("\r\n");
  }

  function dayStamp(value) {
    var match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return match ? match[1] + match[2] + match[3] : null;
  }

  function buildIcs(event) {
    var start;
    var end;
    if (event.allDay) {
      start = dayStamp(event.start);
      end = dayStamp(event.end);
    } else {
      start = utcStamp(new Date(event.start));
      end = utcStamp(new Date(event.end));
    }
    if (!start || !end) return null;
    var now = new Date();
    var stamp = utcStamp(now);
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Sakan//Undangan Digital//ID",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + (event.uid || "event-" + Date.now() + "@undangan.local"),
      "DTSTAMP:" + stamp,
      event.allDay ? "DTSTART;VALUE=DATE:" + start : "DTSTART:" + start,
      event.allDay ? "DTEND;VALUE=DATE:" + end : "DTEND:" + end,
      "SUMMARY:" + escapeIcs(event.title || event.label || "Undangan"),
      "LOCATION:" + escapeIcs([event.venue, event.address].filter(Boolean).join(", ")),
      "DESCRIPTION:" + escapeIcs(event.description || "")
    ];
    if (event.alarmMinutes) {
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DESCRIPTION:" + escapeIcs(event.title || event.label || "Undangan"),
        "TRIGGER:-PT" + event.alarmMinutes + "M",
        "END:VALARM"
      );
    }
    lines.push("END:VEVENT", "END:VCALENDAR");
    return lines.map(foldLine).join("\r\n") + "\r\n";
  }

  function downloadIcs(key) {
    var event = cfg.events && cfg.events[key];
    if (!event) return;
    var body = buildIcs(event);
    if (!body) return;
    var blob = new Blob([body], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = event.filename || key + ".ics";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function initCalendar() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest ? event.target.closest("[data-ics]") : null;
      if (!btn) return;
      downloadIcs(btn.getAttribute("data-ics"));
    });
  }

  function initCopy() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest ? event.target.closest("[data-copy]") : null;
      if (!btn) return;
      var value = btn.getAttribute("data-copy") || "";
      var status = $("[data-copy-status]");
      var announce = function (message) {
        if (status) status.textContent = message;
      };
      var fallback = function () {
        var field = document.createElement("textarea");
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        var ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (err) {
          ok = false;
        }
        field.remove();
        return ok;
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          function () {
            announce("Nomor rekening disalin.");
          },
          function () {
            announce(fallback() ? "Nomor rekening disalin." : "Salin manual: " + value);
          }
        );
      } else {
        announce(fallback() ? "Nomor rekening disalin." : "Salin manual: " + value);
      }
    });
  }

  // ------------------------------------------------------------ google map --

  function initMap() {
    var map = $("[data-map]");
    if (!map || !cfg.events) return;
    var tabs = $all("[data-map-tab]", map);
    var iframe = $("[data-map-iframe]", map);
    var panel = $("[data-map-panel]", map);
    var caption = $("[data-map-caption]", map);
    if (!iframe) return;
    var currentUrl = "";

    function embedUrl(event) {
      if (!event) return "";
      if (event.embedUrl) return event.embedUrl;
      var query = event.mapQuery || [event.venue, event.address].filter(Boolean).join(", ");
      return "https://www.google.com/maps?q=" + encodeURIComponent(query) + "&z=16&hl=id&output=embed";
    }

    if (!tabs.length) {
      var singleKey = map.getAttribute("data-map-event") || Object.keys(cfg.events)[0];
      var single = cfg.events[singleKey];
      if (!single) return;
      var singleUrl = embedUrl(single);
      if (singleUrl) iframe.src = singleUrl;
      iframe.title = "Peta Google lokasi " + (single.venue || single.label || "acara");
      if (caption) caption.textContent = "Peta Google untuk " + (single.venue || single.label) + ". Geser peta untuk menjelajah.";
      return;
    }

    function select(key, focusTab, animate) {
      var event = cfg.events[key];
      if (!event) return;
      var url = embedUrl(event);
      if (url && url !== currentUrl) {
        iframe.src = url;
        currentUrl = url;
      }
      iframe.title = "Peta Google lokasi " + (event.label || event.venue) + (event.venue && event.label ? " di " + event.venue : "");
      if (caption) caption.textContent = "Peta Google untuk " + (event.venue || event.label) + ". Geser peta untuk menjelajah.";
      tabs.forEach(function (tab) {
        var active = tab.getAttribute("data-map-tab") === key;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.tabIndex = active ? 0 : -1;
        if (active && panel) panel.setAttribute("aria-labelledby", tab.id);
        if (active && focusTab) tab.focus();
      });
      if (Inv.kinetic && Inv.kinetic.positionMapInk) {
        window.requestAnimationFrame(function () {
          Inv.kinetic.positionMapInk(!!animate);
        });
      }
      if (animate && panel && hasGsap && !reduceMotion.matches) {
        window.gsap.fromTo(
          panel,
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.85, ease: "expo.out", overwrite: true }
        );
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        select(tab.getAttribute("data-map-tab"), false, true);
      });
      tab.addEventListener("keydown", function (event) {
        var target = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") target = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") target = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") target = tabs[0];
        else if (event.key === "End") target = tabs[tabs.length - 1];
        if (!target) return;
        event.preventDefault();
        select(target.getAttribute("data-map-tab"), true, true);
      });
    });

    var firstKey = tabs[0].getAttribute("data-map-tab");
    if (cfg.events[firstKey]) {
      var first = cfg.events[firstKey];
      currentUrl = first.embedUrl || iframe.getAttribute("src") || "";
      if (first.embedUrl && first.embedUrl !== iframe.getAttribute("src")) iframe.src = first.embedUrl;
      iframe.title = "Peta Google lokasi " + (first.label || first.venue) + (first.venue && first.label ? " di " + first.venue : "");
      if (caption) caption.textContent = "Peta Google untuk " + (first.venue || first.label) + ". Geser peta untuk menjelajah.";
    }
    select(firstKey, false, false);
  }

  // ---------------------------------------------------------------- cursor ---

  function initCursor() {
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!hasGsap || reduceMotion.matches || !fine.matches) return;
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    doc.classList.add("has-cursor");

    var gsap = window.gsap;
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    var dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    var dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    var ringX = gsap.quickTo(ring, "x", { duration: 0.4, ease: "power3" });
    var ringY = gsap.quickTo(ring, "y", { duration: 0.4, ease: "power3" });
    var visible = false;

    function show(x, y) {
      if (!visible) {
        visible = true;
        gsap.set([dot, ring], { x: x, y: y });
      }
      dotX(x);
      dotY(y);
      ringX(x);
      ringY(y);
    }

    window.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType === "touch") return;
        show(event.clientX, event.clientY);
        var isText = !!(event.target.closest && event.target.closest("input, textarea, select"));
        doc.classList.toggle("cursor-text", isText);
      },
      { passive: true }
    );
    document.addEventListener("pointerleave", function () {
      visible = false;
      doc.classList.remove("cursor-active");
    });
    document.addEventListener("pointerover", function (event) {
      var active = !!(event.target.closest && event.target.closest("a, button, [data-magnetic], summary"));
      doc.classList.toggle("cursor-active", active);
    });
    document.addEventListener("pointerdown", function () {
      doc.classList.add("cursor-down");
    });
    document.addEventListener("pointerup", function () {
      doc.classList.remove("cursor-down");
    });
  }

  // ------------------------------------------------------------------ init ---

  function init() {
    window.clearTimeout(window.__thresholdFallback);
    hero = $("#hero");
    threshold = $("[data-threshold]");
    heroCal = hero ? $(".cal", hero) : null;

    applyContent();
    applyGuest();
    initNav();
    initAnchors();
    collectScenes();
    opened = forceOpened || sessionOpened;

    if (heroCal && Inv.calligraphy && !reduceMotion.matches) Inv.calligraphy.arm(heroCal);

    initLenis();
    initCalendar();
    initCopy();
    initMap();
    initCursor();
    if (Inv.audio) Inv.audio.init();
    if (Inv.botanicals) Inv.botanicals.init({ lenis: lenis });
    if (Inv.petals) Inv.petals.init({ lenis: lenis });
    if (Inv.field) Inv.field.init({ lenis: lenis });
    if (Inv.kinetic) Inv.kinetic.init({ lenis: lenis });

    if (opened) {
      if (threshold) {
        threshold.hidden = true;
        threshold.setAttribute("aria-hidden", "true");
      }
      doc.classList.remove("is-locked");
      pageStarted = false;
      if (Inv.field) Inv.field.setActive(true);
      startPage(true, 0);
    } else {
      doc.classList.add("is-locked");
      setPageInert(true);
      if (Inv.field) Inv.field.setActive(false);
      setupThreshold();
      window.addEventListener(
        "scroll",
        function () {
          if (!opened && doc.classList.contains("is-locked") && window.scrollY !== 0) {
            window.scrollTo(0, 0);
          }
        },
        { passive: true }
      );
    }

    if (hasScrollTrigger) {
      initScrollChoreography();
      window.ScrollTrigger.addEventListener("refresh", function () {
        updateChrome(window.scrollY || 0, Math.max(0, doc.scrollHeight - window.innerHeight));
      });
    }
    window.addEventListener("scroll", scheduleChrome, { passive: true });
    updateChrome(window.scrollY || 0, Math.max(0, doc.scrollHeight - window.innerHeight));

    // If the inline threshold safety timer fired before scripts arrived,
    // open the invitation rather than leaving the page locked.
    if (!opened && doc.classList.contains("threshold-skipped")) {
      opened = true;
      if (threshold) {
        threshold.hidden = true;
        threshold.setAttribute("aria-hidden", "true");
      }
      setPageInert(false);
      doc.classList.remove("is-locked");
      if (lenis) lenis.start();
      if (Inv.field) Inv.field.setActive(true);
      startPage(true, 0);
    }

    // Small surface for content edits and automated checks.
    Inv.app = {
      open: openInvitation,
      applyContent: applyContent,
      applyGuest: applyGuest,
      map: initMap,
      audio: Inv.audio,
      calligraphy: Inv.calligraphy,
      botanicals: Inv.botanicals,
      petals: Inv.petals,
      field: Inv.field,
      kinetic: Inv.kinetic,
      lenis: function () {
        return lenis;
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
