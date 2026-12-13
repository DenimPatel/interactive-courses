/* Guide kit — Plotly 3D scene helpers for NEW interactive guide pages.
 * Promoted from the shared-scene setup duplicated across the multi-view-geometry pages
 * (see vision/multi-view-geometry/pinhole-camera/index.html and siblings): the running
 * cube scene's vertex/edge tables, a wireframe cube trace, a camera-frustum trace, and
 * the base Plotly 3D scene layout. Requires assets/js/guide-math.js? No — self-contained,
 * but expects Plotly to already be loaded (guide-head.html's `plotly: true` include).
 * The 19 existing vision pages keep their own inline copies; new pages should use
 * window.GuidePlot3D instead.
 * Load after Plotly and before any page-specific <script>.
 *
 * Keyboard (#99, #121): Plotly has no arrow orbit, so makeFocusable()
 * gives .g-plot3d divs tabindex/role/aria-label; arrows orbit the eye
 * via Plotly.relayout (drag parity, polar clamped). focusable===false opts out.
 *
 * Loading skeleton (#230): a .g-plot3d div shows "Loading 3D scene…" (aria-busy)
 * from helper load until its first Plotly paint, then clears; first-paint only,
 * later reacts never re-show it. If Plotly never paints (CDN blocked/slow), a
 * 10s timer swaps in a failure message instead of an infinite skeleton. Pages
 * that call Plotly.react/newPlot directly clear via a MutationObserver on the
 * div; bindScene additionally clears on the returned promise. Nothing throws. */
(function (global) {
  "use strict";

  function css(name) {
    if (typeof document === 'undefined' || !document.documentElement) return '';
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  // Resolved at CALL time, never cached in module state. The two constants this
  // file used to read once at load were the exact read-once defect the theme
  // layer exists to remove: a Plotly scene built after a theme switch fell back
  // to the colours the page loaded with. The fallbacks are the light scheme's
  // values, so a page with no theme.css looks like light rather than like a
  // palette this file predates.
  function themeColors() {
    var G = global.Guide;
    if (G && G.themeColors) return G.themeColors();
    return {
      text: css('--color-text') || '#0c1118',
      divider: css('--color-divider') || '#d9dee6',
      grid: css('--c-grid') || css('--color-divider') || '#e3e7ed',
      font: css('--font-body') || 'sans-serif'
    };
  }

  // ---------- shared scene: a cube centered at the origin ----------
  var CUBE_R = 0.9;
  var CUBE_VERTS = [];
  [-1, 1].forEach(function (sx) {
    [-1, 1].forEach(function (sy) {
      [-1, 1].forEach(function (sz) {
        CUBE_VERTS.push([sx * CUBE_R, sy * CUBE_R, sz * CUBE_R]);
      });
    });
  });
  function vi(x, y, z) { // index into CUBE_VERTS by sign bits
    return ((x > 0 ? 1 : 0) << 2) | ((y > 0 ? 1 : 0) << 1) | (z > 0 ? 1 : 0);
  }
  var CUBE_EDGES = [];
  [-1, 1].forEach(function (sy) { [-1, 1].forEach(function (sz) { CUBE_EDGES.push([vi(-1, sy, sz), vi(1, sy, sz)]); }); });
  [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { CUBE_EDGES.push([vi(sx, -1, sz), vi(sx, 1, sz)]); }); });
  [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { CUBE_EDGES.push([vi(sx, sy, -1), vi(sx, sy, 1)]); }); });

  function cubeLineTrace(color, width) {
    var xs = [], ys = [], zs = [];
    CUBE_EDGES.forEach(function (e) {
      var a = CUBE_VERTS[e[0]], b = CUBE_VERTS[e[1]];
      xs.push(a[0], b[0], null); ys.push(a[1], b[1], null); zs.push(a[2], b[2], null);
    });
    return { type: 'scatter3d', mode: 'lines', x: xs, y: ys, z: zs, line: { color: color, width: width || 4 }, hoverinfo: 'skip' };
  }

  // Draws a small wireframe frustum pyramid for a camera at cam.C looking along
  // cam.R[2] (forward), with cam.R[0]/cam.R[1] as right/down. Pair with GuideMath.orbitCamera.
  function cameraFrustumTrace(cam, color, size) {
    size = size || 0.55;
    var right = cam.R[0], down = cam.R[1], fwd = cam.R[2];
    var GM = global.GuideMath;
    function add(a, b) { return GM ? GM.add(a, b) : [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function scaleV(a, s) { return GM ? GM.scale(a, s) : [a[0] * s, a[1] * s, a[2] * s]; }
    var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) {
      return add(add(cam.C, scaleV(fwd, size)),
        add(scaleV(right, s[0] * size * 0.6), scaleV(down, s[1] * size * 0.6)));
    });
    var xs = [], ys = [], zs = [];
    corners.forEach(function (pt) { xs.push(cam.C[0], pt[0], null); ys.push(cam.C[1], pt[1], null); zs.push(cam.C[2], pt[2], null); });
    for (var i = 0; i < 4; i++) {
      var a = corners[i], b = corners[(i + 1) % 4];
      xs.push(a[0], b[0], null); ys.push(a[1], b[1], null); zs.push(a[2], b[2], null);
    }
    return { type: 'scatter3d', mode: 'lines', x: xs, y: ys, z: zs, line: { color: color, width: 3 }, hoverinfo: 'skip' };
  }

  function cameraCenterTrace(cam, color) {
    return { type: 'scatter3d', mode: 'markers', x: [cam.C[0]], y: [cam.C[1]], z: [cam.C[2]], marker: { size: 5, color: color }, hoverinfo: 'skip' };
  }

  // Resolve an axis range from the several shapes callers use:
  //   undefined                    -> fallback
  //   [min, max]                   -> same range on every axis
  //   [[x0,x1],[y0,y1],[z0,z1]]    -> one per axis, in x/y/z order
  //   {x:[x0,x1], y:..., z:...}    -> one per axis by name
  function axisRange(spec, which, fallback) {
    if (!spec) return fallback;
    var idx = which === 'x' ? 0 : which === 'y' ? 1 : 2;
    if (Array.isArray(spec)) {
      if (spec.length === 2 && typeof spec[0] === 'number' && typeof spec[1] === 'number') return spec;
      return spec[idx] || fallback;
    }
    if (typeof spec === 'object' && spec[which]) return spec[which];
    return fallback;
  }

  // Base Plotly 3D scene layout, theme-aware via the site's --color-* tokens.
  // The cube default ([-6,6] on all axes, aspectmode 'cube') is preserved for the
  // existing vision scenes. For a z = f(x,y) surface, pass a per-axis range and
  // let the aspect follow the data, e.g.:
  //   GuidePlot3D.baseLayout({ range: {x:[-3,3], y:[-3,3], z:[-1,5]},
  //                            aspectmode: 'data' })
  // opts: {range, aspectmode, aspect:{x,y,z}, eye, colors}
  function baseLayout(opts) {
    opts = opts || {};
    // Resolve theme colours at call time so a runtime theme switch is picked up.
    var t = themeColors();
    var c = opts.colors || {};
    var text = c.text || t.text;
    var grid = c.grid || t.grid;
    var rx = axisRange(opts.range, 'x', [-6, 6]);
    var ry = axisRange(opts.range, 'y', [-6, 6]);
    var rz = axisRange(opts.range, 'z', [-6, 6]);
    // The axis RULE is the border; the pane gridlines are the plot grid. They used
    // to be the same value, which is the same "one thing saying the numbers
    // twice" problem a 2-D plot has: --c-grid is deliberately one step quieter
    // than --c-border, and theme.css can turn the grid off entirely for a reader
    // who wants the ruler gone.
    var scene = {
      xaxis: { range: rx, backgroundcolor: 'transparent', gridcolor: grid, zerolinecolor: text, color: text, title: opts.xTitle || 'x' },
      yaxis: { range: ry, backgroundcolor: 'transparent', gridcolor: grid, zerolinecolor: text, color: text, title: opts.yTitle || 'y' },
      zaxis: { range: rz, backgroundcolor: 'transparent', gridcolor: grid, zerolinecolor: text, color: text, title: opts.zTitle || 'z' },
      aspectmode: opts.aspectmode || 'cube',
      camera: { eye: opts.eye || { x: 1.4, y: -1.4, z: 1.0 } }
    };
    if (opts.aspect) scene.aspectratio = opts.aspect;
    return {
      autosize: true, margin: { l: 0, r: 0, t: 0, b: 0 }, showlegend: false, paper_bgcolor: 'transparent',
      scene: scene
    };
  }

  // Keyboard orbit (#121) — see header.
  var DEFAULT_FOCUS_LABEL = '3D view — arrow keys orbit';
  var ORBIT_STEP = 0.12;
  var POLAR_MIN = 0.08, POLAR_MAX = Math.PI - 0.08;
  function orbitEye(eye, dAz, dPolar) {
    var r = Math.sqrt(eye.x * eye.x + eye.y * eye.y + eye.z * eye.z) || 1;
    var az = Math.atan2(eye.y, eye.x) + dAz;
    var polar = Math.acos(Math.max(-1, Math.min(1, eye.z / r))) + dPolar;
    polar = Math.max(POLAR_MIN, Math.min(POLAR_MAX, polar));
    var sp = Math.sin(polar);
    return { x: r * sp * Math.cos(az), y: r * sp * Math.sin(az), z: r * Math.cos(polar) };
  }
  function bindOrbitKeys(div) {
    if (div.__gplot3dKeys) return;
    div.__gplot3dKeys = true;
    div.addEventListener('keydown', function (ev) {
      var dAz = 0, dPolar = 0;
      if (ev.key === 'ArrowRight') dAz = -ORBIT_STEP;
      else if (ev.key === 'ArrowLeft') dAz = ORBIT_STEP;
      else if (ev.key === 'ArrowDown') dPolar = ORBIT_STEP;
      else if (ev.key === 'ArrowUp') dPolar = -ORBIT_STEP;
      else return;
      var P = global.Plotly, gd = div;
      var full = gd._fullLayout && gd._fullLayout.scene && gd._fullLayout.scene.camera;
      var eye = (full && full.eye) || (gd.layout && gd.layout.scene && gd.layout.scene.camera && gd.layout.scene.camera.eye);
      if (!P || typeof P.relayout !== 'function' || !eye) return;
      ev.preventDefault();
      P.relayout(gd, { 'scene.camera.eye': orbitEye(eye, dAz, dPolar) });
    });
  }
  function makeFocusable(div, opts) {
    opts = opts || {};
    if (!div || typeof div.setAttribute !== 'function') return div;
    if (opts.focusable === false) return div;
    if (!div.getAttribute('tabindex')) div.setAttribute('tabindex', '0');
    if (!div.getAttribute('role')) div.setAttribute('role', 'application');
    if (!div.getAttribute('aria-label') && !div.getAttribute('aria-labelledby')) {
      div.setAttribute('aria-label', opts.ariaLabel || DEFAULT_FOCUS_LABEL);
    }
    if (typeof div.addEventListener === 'function') bindOrbitKeys(div);
    return div;
  }

  function focusExistingPlots() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    var divs = document.querySelectorAll('.g-plot3d');
    for (var i = 0; i < divs.length; i++) {
      makeFocusable(divs[i]);
      markLoading(divs[i]);
    }
  }
  if (typeof document !== 'undefined') {
    // Mark now, before the helper returns: .g-plot3d divs above the
    // <script> are already parsed when it runs, so the skeleton appears
    // during the (possibly delayed) Plotly fetch instead of after it.
    // DOMContentLoaded catches any divs parsed from here on.
    focusExistingPlots();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', focusExistingPlots, false);
  }

  // ---------- loading skeleton (#230) ----------
  // Static (no pulse animation) by design: nothing to gate under reduced-motion.
  // First paint only: __gs flips false once cleared, so later reacts never
  // re-show it. Pages calling Plotly directly clear via the poll below.
  function markLoading(div) {
    if (!div || div.__gs !== undefined) return;
    div.__gs = false;
    try {
      div.setAttribute('aria-busy', 'true');
      div.classList.add('is-loading');
      var s = document.createElement('span');
      s.className = 'g-plot3d-loading';
      s.textContent = 'Loading 3D scene\u2026';
      div.appendChild(s);
      div.__gs = s;
      div.__gt = setTimeout(function () { failLoading(div); }, 10000);
      (function p() {
        if (div.__gs !== s) return;
        if (div.querySelector('svg,canvas')) clearLoading(div);
        else div.__gp = setTimeout(p, 250);
      })();
    } catch (e) {}
  }
  function clearLoading(div) {
    clearTimeout(div.__gt); clearTimeout(div.__gp);
    var s = div.__gs;
    if (s && s.parentNode) s.parentNode.removeChild(s);
    div.__gs = false;
    try { div.removeAttribute('aria-busy'); div.classList.remove('is-loading'); } catch (e) {}
  }
  function failLoading(div) {
    var s = div.__gs;
    if (s && s.parentNode) s.textContent = '3D scene failed to load \u2014 check connection and reload';
    try { div.setAttribute('aria-busy', 'false'); div.classList.remove('is-loading'); } catch (e) {}
  }

  // Repaint a Plotly scene when the theme or the reader's preferences change.
  //
  // A canvas can be repainted because the kit owns a repaint function for it. A
  // Plotly div cannot: Plotly has already rasterised the scene into its own
  // buffers and nothing about a CSS custom property change tells it to redraw, so
  // the scene keeps whatever colours it was built with. The fix has to be a
  // re-`react` with a freshly-built layout, and only the page knows its traces.
  // So this is the one-line opt-in a page adds next to its existing
  // `Plotly.react(div, traces, GuidePlot3D.baseLayout({...}), PLOT_OPTS)`:
  //
  //   GuidePlot3D.bindScene(div, function () { return traces; },
  //                              function () { return GuidePlot3D.baseLayout(opts); });
  //
  // It routes through guide-core's scheduler when that is on the page, so adding
  // a scene adds no animation frame, and it is a no-op when guide-core is absent
  // rather than an error. Without this call a scene still *rebuilds* correctly the
  // next time the reader drags it — baseLayout resolves at call time — it just
  // does not switch on its own.
  function bindScene(div, getTraces, getLayout, opts) {
    opts = opts || {};
    if (!div || typeof getTraces !== 'function' || typeof getLayout !== 'function') return function () {};
    function repaint() {
      var P = global.Plotly;
      markLoading(div);
      if (!P) return;
      try {
        var r = null;
        if (typeof P.react === 'function') r = P.react(div, getTraces(), getLayout(), opts.plotly || {});
        else if (typeof P.newPlot === 'function') r = P.newPlot(div, getTraces(), getLayout(), opts.plotly || {});
        if (r && typeof r.then === 'function') r.then(function () { clearLoading(div); },
          function () { failLoading(div); });
        else clearLoading(div);
      } catch (e) { failLoading(div); }
      makeFocusable(div, opts);
    }
    if (global.Guide && global.Guide.onTheme) return global.Guide.onTheme(repaint);
    if (typeof document !== 'undefined') {
      document.addEventListener('ic:theme', repaint, false);
      document.addEventListener('ic:prefs', repaint, false);
    }
    return function () {};
  }

  global.GuidePlot3D = {
    CUBE_VERTS: CUBE_VERTS, CUBE_EDGES: CUBE_EDGES,
    cubeLineTrace: cubeLineTrace, cameraFrustumTrace: cameraFrustumTrace,
    cameraCenterTrace: cameraCenterTrace, baseLayout: baseLayout, bindScene: bindScene,
    makeFocusable: makeFocusable
  };
})(typeof window !== 'undefined' ? window : this);
