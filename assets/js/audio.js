/* Ambient nasheed controller: a hidden YouTube IFrame player, 1.5s volume
   fades, and a hairline HUD cadence that follows playback. Browsers do not
   expose cross-origin audio samples, so the wave is driven by the player's
   real play state, clock and the volume level rather than the vocal signal. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var cfg = Inv.config.audio;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var state = "idle"; // idle | ready | playing | stopping | unavailable
  var player = null;
  var apiRequested = false;
  var apiFailed = false;
  var pendingPlay = false;
  var fadeToken = 0;
  var volume = 0;
  var waveFrame = 0;
  var wavePhase = 0;
  var lastTick = 0;

  var hud = null;
  var toggleBtn = null;
  var statusEl = null;
  var bars = [];

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function setHudState() {
    if (!hud || !toggleBtn) return;
    hud.dataset.state = state;
    var playing = state === "playing";
    toggleBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    toggleBtn.setAttribute("aria-label", playing ? "Senyapkan nasheed" : "Putar nasheed");
    if (state === "unavailable") {
      toggleBtn.disabled = true;
      toggleBtn.setAttribute("aria-label", "Nasheed tidak tersedia");
    } else if (state === "idle") {
      toggleBtn.setAttribute("aria-label", "Siapkan nasheed");
    }
  }

  function settleBars() {
    bars.forEach(function (bar) {
      bar.style.transform = "scaleY(0.24)";
    });
  }

  function paintBars(now) {
    waveFrame = 0;
    if (state !== "playing" || reduceMotion.matches || document.hidden) return;
    var time = (now - lastTick) / 1000;
    lastTick = now;
    wavePhase += time;
    var level = Math.max(0.16, Math.min(1, volume / cfg.startVolume));
    var phrase = 0.72 + 0.28 * Math.sin(wavePhase * 0.62);
    for (var i = 0; i < bars.length; i++) {
      var t = wavePhase * (1.9 + i * 0.23) + i * 1.37;
      var flutter = 0.5 + 0.5 * Math.sin(t) * Math.cos(t * 0.41 + i * 0.8);
      var swell = 0.5 + 0.5 * Math.sin(wavePhase * 0.95 + i * 0.57);
      var value = 0.22 + (0.36 * swell + 0.42 * flutter) * phrase * (0.45 + 0.55 * level);
      bars[i].style.transform = "scaleY(" + Math.max(0.2, Math.min(1, value)).toFixed(3) + ")";
    }
    waveFrame = window.requestAnimationFrame(paintBars);
  }

  function startBars() {
    if (reduceMotion.matches) {
      bars.forEach(function (bar, i) {
        bar.style.transform = "scaleY(" + (0.34 + ((i * 7) % 5) * 0.11).toFixed(2) + ")";
      });
      return;
    }
    if (!waveFrame) {
      lastTick = performance.now();
      waveFrame = window.requestAnimationFrame(paintBars);
    }
  }

  function stopBars() {
    if (waveFrame) {
      window.cancelAnimationFrame(waveFrame);
      waveFrame = 0;
    }
    settleBars();
  }

  function tweenVolume(target, ms, done) {
    var token = ++fadeToken;
    var from = volume;
    var start = performance.now();
    function step(now) {
      if (token !== fadeToken) return;
      var p = Math.min(1, (now - start) / ms);
      var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      volume = from + (target - from) * eased;
      if (player && typeof player.setVolume === "function") {
        player.setVolume(Math.max(0, Math.min(100, Math.round(volume))));
      }
      if (p < 1) {
        window.requestAnimationFrame(step);
      } else if (typeof done === "function") {
        done();
      }
    }
    window.requestAnimationFrame(step);
  }

  function markUnavailable(message) {
    apiFailed = true;
    state = "unavailable";
    pendingPlay = false;
    stopBars();
    setHudState();
    if (message) setStatus(message);
  }

  function createPlayer() {
    if (player || apiFailed || !window.YT || typeof window.YT.Player !== "function") return;
    var vars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      enablejsapi: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      modestbranding: 1,
      playsinline: 1,
      playlist: cfg.videoId,
      rel: 0
    };
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      vars.origin = window.location.origin;
    }
    player = new window.YT.Player("yt-player", {
      width: "24",
      height: "24",
      videoId: cfg.videoId,
      playerVars: vars,
      events: {
        onReady: function () {
          if (apiFailed) return;
          if (typeof player.setVolume === "function") player.setVolume(0);
          volume = 0;
          if (state === "idle") state = "ready";
          stopBars();
          setHudState();
          setStatus("Nasheed siap diputar.");
          if (pendingPlay) {
            pendingPlay = false;
            start();
          }
        },
        onStateChange: function (event) {
          if (apiFailed) return;
          var YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            if (state === "ready") state = "playing";
            setHudState();
            startBars();
          } else if (event.data === YTState.PAUSED || event.data === YTState.ENDED) {
            if (state !== "stopping") {
              state = "ready";
              setHudState();
              stopBars();
            }
          }
        },
        onError: function () {
          markUnavailable("Nasheed tidak dapat diputar di perangkat ini.");
        }
      }
    });
  }

  function loadApi() {
    if (apiRequested || apiFailed) return;
    apiRequested = true;
    if (window.YT && typeof window.YT.Player === "function") {
      createPlayer();
      return;
    }
    var previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof previous === "function") previous();
      createPlayer();
    };
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    tag.onerror = function () {
      markUnavailable("Nasheed tidak dapat dimuat. Undangan tetap dapat dibuka.");
    };
    document.head.appendChild(tag);
    window.setTimeout(function () {
      if (!player && !apiFailed) {
        markUnavailable("Nasheed belum siap. Undangan tetap dapat dibuka.");
      }
    }, 9000);
  }

  function start() {
    if (apiFailed) return false;
    if (!player || state === "idle") {
      pendingPlay = true;
      loadApi();
      return false;
    }
    if (state === "unavailable") return false;
    state = "playing";
    setHudState();
    startBars();
    if (typeof player.unMute === "function") player.unMute();
    if (typeof player.playVideo === "function") player.playVideo();
    tweenVolume(cfg.startVolume, cfg.fadeMs, function () {
      if (state === "playing") setStatus("Nasheed sedang diputar.");
    });
    return true;
  }

  function stop() {
    if (state !== "playing") return;
    state = "stopping";
    setHudState();
    stopBars();
    tweenVolume(0, cfg.fadeMs, function () {
      if (state !== "stopping") return;
      if (player && typeof player.pauseVideo === "function") player.pauseVideo();
      state = "ready";
      setHudState();
      stopBars();
      setStatus("Nasheed disenyapkan.");
    });
  }

  function toggle() {
    if (state === "playing") {
      stop();
      return false;
    }
    return start();
  }

  function init() {
    hud = $("[data-hud]");
    toggleBtn = $("[data-audio-toggle]");
    statusEl = $("[data-audio-status]");
    bars = Array.prototype.slice.call(document.querySelectorAll(".hud__bar"));
    if (!hud || !toggleBtn) return;

    settleBars();
    setHudState();
    toggleBtn.addEventListener("click", function () {
      toggle();
    });
    loadApi();

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", function () {
        if (state === "playing") {
          stopBars();
          startBars();
        }
      });
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (waveFrame) {
          window.cancelAnimationFrame(waveFrame);
          waveFrame = 0;
        }
      } else if (state === "playing") {
        startBars();
      }
    });
  }

  Inv.audio = {
    init: init,
    start: start,
    stop: stop,
    toggle: toggle,
    getState: function () {
      return state;
    }
  };
})();
