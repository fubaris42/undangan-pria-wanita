/* Hyper-reactive background: a full-bleed WebGL "light field" that bends
   around the pointer, warps with scroll velocity, and shifts between the
   tusk-light and deep-forest palettes as each scene enters the viewport. */
(function () {
  "use strict";

  var Inv = (window.Invitation = window.Invitation || {});
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var canvas = null;
  var gl = null;
  var program = null;
  var quad = null;
  var uniforms = {};
  var lenis = null;
  var tickerAttached = false;
  var running = false;
  var ready = false;
  var contextLost = false;

  var state = {
    tone: 0,
    toneTarget: 0,
    scene: 0,
    sceneTarget: 0,
    px: 0.5,
    py: 0.55,
    tx: 0.5,
    ty: 0.55,
    vel: 0,
    velTarget: 0,
    scroll: 0,
    scrollTarget: 0,
    last: 0,
    time: 0,
    lastScrollY: 0,
    gyro: false
  };

  var VERT = [
    "attribute vec2 aPos;",
    "void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }"
  ].join("\n");

  var FRAG = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 uRes;",
    "uniform float uTime;",
    "uniform vec2 uPointer;",
    "uniform float uVelocity;",
    "uniform float uTone;",
    "uniform float uScene;",
    "uniform float uScroll;",
    "uniform float uMotion;",
    "float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
    "float noise(vec2 p){",
    "  vec2 i = floor(p); vec2 f = fract(p);",
    "  vec2 u = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);",
    "}",
    "float fbm(vec2 p){",
    "  float v = 0.0; float a = 0.5;",
    "  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);",
    "  for(int i = 0; i < 4; i++){ v += a * noise(p); p = rot * p * 2.02 + 11.7; a *= 0.5; }",
    "  return v;",
    "}",
    "float contour(float x, float width){",
    "  float d = abs(fract(x) - 0.5);",
    "  return smoothstep(0.5 - width, 0.5, d);",
    "}",
    "void main(){",
    "  vec2 res = uRes;",
    "  float mn = min(res.x, res.y);",
    "  vec2 p = (gl_FragCoord.xy - 0.5 * res) / mn;",
    "  vec2 ptr = (uPointer * res - 0.5 * res) / mn;",
    "  float t = uTime;",
    "  float motion = uMotion;",
    "  float vel = clamp(uVelocity, -1.0, 1.0);",
    "  float scene = uScene;",
    "  float tone = smoothstep(0.0, 1.0, uTone);",
    "  float pd = length(p - ptr);",
    "  float lens = exp(-pd * pd * 6.5);",
    "  float halo = exp(-pd * 2.4);",
    "  vec2 q = p;",
    "  q.y += uScroll * 0.45;",
    "  q += vec2(vel * 0.08, -vel * 0.12);",
    "  float w1 = fbm(q * 1.25 + vec2(t * 0.035, -t * 0.024) + scene * 0.9);",
    "  float w2 = fbm(q * 2.10 - vec2(t * 0.028, t * 0.041) + 4.3 + scene * 0.4);",
    "  float w3 = fbm(q * 3.60 + vec2(t * 0.020, -t * 0.030) + 9.1);",
    "  vec2 flow = vec2(w1 - 0.5, w2 - 0.5);",
    "  vec2 wp = p + flow * (0.42 + 0.10 * abs(vel) + 0.08 * lens);",
    "  vec2 dir = (p - ptr) / max(pd, 0.0001);",
    "  wp += dir * lens * 0.075 * sin(pd * 17.0 - t * 1.7) * motion;",
    "  wp += dir * lens * 0.04 * motion;",
    "  float f1 = wp.y * 2.25 + wp.x * 0.62 + w3 * 1.15 + w1 * 0.75 + vel * 0.22 + scene * 0.35;",
    "  float f2 = wp.x * 1.85 - wp.y * 0.42 + w2 * 1.35 + w3 * 0.55 - scene * 0.25;",
    "  float l1 = contour(f1 * 2.15 + 0.12, 0.018);",
    "  float l2 = contour(f2 * 1.75 + 0.37, 0.014);",
    "  float l3 = contour((f1 + f2) * 1.05 + 0.60, 0.010);",
    "  float band = smoothstep(0.44, 0.56, 0.5 + 0.5 * sin((f1 * 1.35 + f2 * 0.45) * 3.14159 + t * 0.02));",
    "  float band2 = smoothstep(0.48, 0.52, 0.5 + 0.5 * sin((f2 * 1.60 - f1 * 0.20) * 3.14159 - t * 0.015));",
    "  vec3 paper = vec3(0.949, 0.941, 0.902);",
    "  vec3 paper2 = vec3(0.918, 0.902, 0.847);",
    "  vec3 ink = vec3(0.086, 0.129, 0.094);",
    "  vec3 deep = vec3(0.141, 0.200, 0.149);",
    "  vec3 deep2 = vec3(0.180, 0.251, 0.192);",
    "  vec3 sage = vec3(0.290, 0.361, 0.302);",
    "  vec3 sageSoft = vec3(0.659, 0.722, 0.667);",
    "  vec3 accent = vec3(0.878, 0.427, 0.275);",
    "  vec3 accent2 = vec3(0.953, 0.663, 0.549);",
    "  vec3 light = mix(paper, paper2, smoothstep(-0.7, 0.9, p.y * 0.8 + w1 * 0.5 - 0.1));",
    "  light = mix(light, sage, band * 0.055 + band2 * 0.035);",
    "  light = mix(light, sage, l1 * 0.16 + l2 * 0.11 + l3 * 0.06);",
    "  light = mix(light, ink, smoothstep(0.62, 1.0, l1) * lens * 0.18);",
    "  light += accent * lens * 0.13 * (0.75 + 0.25 * sin(t * 1.1 + pd * 9.0) * motion);",
    "  light += accent2 * l2 * lens * 0.25;",
    "  vec3 dark = mix(deep, deep2, smoothstep(-0.75, 0.9, p.y * 0.9 + w1 * 0.6 - 0.05));",
    "  dark = mix(dark, sage, band * 0.12 + band2 * 0.07);",
    "  dark = mix(dark, sageSoft, l1 * 0.27 + l2 * 0.17 + l3 * 0.09);",
    "  dark += accent * halo * 0.16 * (0.7 + 0.3 * sin(t * 0.9 + pd * 7.0) * motion);",
    "  dark += accent * lens * 0.26;",
    "  dark += accent2 * l2 * lens * 0.45;",
    "  dark += accent2 * l1 * halo * 0.12;",
    "  vec3 col = mix(light, dark, tone);",
    "  float vig = 1.0 - 0.22 * dot(p, p);",
    "  col *= mix(1.0, clamp(vig, 0.7, 1.0), 0.7);",
    "  float g = hash(gl_FragCoord.xy * 0.7 + fract(t) * 13.0) - 0.5;",
    "  col += g * 0.018;",
    "  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
    "}"
  ].join("\n");

  function compile(type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error("Shader compile failed: " + log);
    }
    return shader;
  }

  function buildProgram() {
    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("Program link failed: " + gl.getProgramInfoLog(prog));
    }
    program = prog;
    gl.useProgram(program);
    ["uRes", "uTime", "uPointer", "uVelocity", "uTone", "uScene", "uScroll", "uMotion"].forEach(function (name) {
      uniforms[name] = gl.getUniformLocation(program, name);
    });
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  function resize() {
    if (!canvas || !gl) return;
    var w = window.innerWidth || 1;
    var h = window.innerHeight || 1;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var maxPixels = 2300000;
    if (w * h * dpr * dpr > maxPixels) dpr = Math.sqrt(maxPixels / (w * h));
    dpr = Math.max(1, dpr);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (reduceMotion.matches) renderFrame(0, true);
  }

  function draw() {
    if (!ready || contextLost) return;
    gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uTime, state.time);
    gl.uniform2f(uniforms.uPointer, state.px, state.py);
    gl.uniform1f(uniforms.uVelocity, state.vel);
    gl.uniform1f(uniforms.uTone, state.tone);
    gl.uniform1f(uniforms.uScene, state.scene);
    gl.uniform1f(uniforms.uScroll, state.scroll);
    gl.uniform1f(uniforms.uMotion, reduceMotion.matches ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function renderFrame(now, snap) {
    if (!ready || contextLost) return;
    var dt = state.last ? Math.min(0.05, Math.max(0.001, (now - state.last) / 1000)) : 0.016;
    state.last = now;
    if (snap) {
      state.tone = state.toneTarget;
      state.scene = state.sceneTarget;
      state.px = state.tx;
      state.py = state.ty;
      state.vel = state.velTarget;
      state.scroll = state.scrollTarget;
    } else {
      var kTone = 1 - Math.exp(-dt * 5.5);
      var kPtr = 1 - Math.exp(-dt * 5.0);
      var kVel = 1 - Math.exp(-dt * 4.0);
      var kScene = 1 - Math.exp(-dt * 2.4);
      state.tone += (state.toneTarget - state.tone) * kTone;
      state.scene += (state.sceneTarget - state.scene) * kScene;
      state.px += (state.tx - state.px) * kPtr;
      state.py += (state.ty - state.py) * kPtr;
      state.vel += (state.velTarget - state.vel) * kVel;
      state.scroll += (state.scrollTarget - state.scroll) * kVel;
      state.time += dt;
    }
    draw();
  }

  function tick(timeMs) {
    if (!ready || contextLost) return;
    if (document.hidden || !running) {
      state.last = 0;
      return;
    }
    if (reduceMotion.matches) return;
    // read Lenis velocity when present; otherwise infer from window scroll
    if (lenis && typeof lenis.velocity === "number") {
      state.velTarget = Math.max(-1, Math.min(1, lenis.velocity / 55));
    } else {
      var y = window.scrollY || 0;
      var dv = (y - state.lastScrollY) / 14;
      state.lastScrollY = y;
      state.velTarget += (Math.max(-1, Math.min(1, dv)) - state.velTarget) * 0.25;
    }
    renderFrame(timeMs || performance.now(), false);
  }

  function onPointer(event) {
    if (event.pointerType === "touch") return;
    var w = window.innerWidth || 1;
    var h = window.innerHeight || 1;
    state.tx = event.clientX / w;
    state.ty = 1 - event.clientY / h;
  }

  function onTouch(event) {
    var t = event.touches && event.touches[0];
    if (!t) return;
    var w = window.innerWidth || 1;
    var h = window.innerHeight || 1;
    state.tx = t.clientX / w;
    state.ty = 1 - t.clientY / h;
  }

  function onOrient(event) {
    if (typeof event.gamma !== "number" || typeof event.beta !== "number") return;
    state.gyro = true;
    state.tx = 0.5 + Math.max(-1, Math.min(1, event.gamma / 35)) * 0.32;
    state.ty = 0.5 - Math.max(-1, Math.min(1, (event.beta - 45) / 45)) * 0.26;
  }

  function fallback(reason) {
    ready = false;
    contextLost = true;
    document.documentElement.classList.add("no-webgl");
    if (window.console && console.warn) console.warn("Field fallback:", reason);
  }

  function init(options) {
    options = options || {};
    lenis = options.lenis || null;
    canvas = document.getElementById("field");
    if (!canvas) return;
    try {
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false
      }) || canvas.getContext("experimental-webgl");
    } catch (err) {
      gl = null;
    }
    if (!gl) {
      fallback("WebGL unavailable");
      return;
    }
    canvas.addEventListener("webglcontextlost", function (event) {
      event.preventDefault();
      contextLost = true;
    });
    canvas.addEventListener("webglcontextrestored", function () {
      try {
        contextLost = false;
        buildProgram();
        resize();
        ready = true;
        running = true;
        if (reduceMotion.matches) renderFrame(0, true);
      } catch (err) {
        fallback(err.message);
      }
    });
    try {
      buildProgram();
    } catch (err) {
      fallback(err.message);
      return;
    }
    ready = true;
    resize();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("deviceorientation", onOrient, { passive: true });
    window.addEventListener(
      "scroll",
      function () {
        if (!lenis) {
          var limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          state.scrollTarget = Math.max(0, Math.min(1, (window.scrollY || 0) / limit));
        }
      },
      { passive: true }
    );
    if (reduceMotion.matches) {
      renderFrame(0, true);
    } else if (window.gsap && typeof window.gsap.ticker.add === "function") {
      // GSAP's ticker hands us seconds; the field works in milliseconds.
      window.gsap.ticker.add(function (time) {
        tick(time * 1000);
      });
      tickerAttached = true;
    } else {
      var loop = function (now) {
        tick(now);
        window.requestAnimationFrame(loop);
      };
      window.requestAnimationFrame(loop);
    }
    running = true;
  }

  function setTone(tone, sceneIndex, sceneCount) {
    state.toneTarget = tone ? 1 : 0;
    if (typeof sceneIndex === "number") {
      state.sceneTarget = sceneCount > 1 ? sceneIndex / (sceneCount - 1) : 0;
    }
    if (reduceMotion.matches && ready) renderFrame(0, true);
  }

  function setScroll(progress) {
    state.scrollTarget = Math.max(0, Math.min(1, progress || 0));
  }

  function setVelocity(v) {
    state.velTarget = Math.max(-1, Math.min(1, v || 0));
  }

  function setActive(value) {
    running = !!value;
    if (running) state.last = 0;
  }

  function refresh() {
    resize();
  }

  Inv.field = {
    init: init,
    setTone: setTone,
    setScroll: setScroll,
    setVelocity: setVelocity,
    setActive: setActive,
    refresh: refresh
  };
})();
