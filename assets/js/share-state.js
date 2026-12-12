/* share-state.js — opt-in shareable demo state (#184, lazy-loaded) +
 * § step anchors (#194) + fullscreen demos (#193). Kit-only: LLM-training
 * pages load neither guide-core.js nor this file, so their .llmt- steps
 * (which also carry .g-step) deliberately get no anchors.
 *
 * window.GuideShare = { init(ids), copyLink(), stampAnchors(), fullscreen(el) }
 *
 * Loaded ONLY on pages that opt in (a deferred <script> tag in those
 * pages' markup); guide-core.js is deliberately untouched so pages that
 * do not opt in pay zero bytes. The predecessor attempt grew
 * guide-core.js by 2261 B against 1734 B of median headroom and STOPPED;
 * this sibling file escapes that by costing nothing on non-opt-in pages.
 *
 * API
 *   GuideShare.init(['value-slider'])        // ids of <input type=range>
 *   GuideShare.init(['a-slider', 'b-slider'])
 * Each id names the slider element; its hash key is the element's
 * [data-share] attribute if present, else its id, else its name.
 * min/max/step are read from the element's own attributes — the same
 * values Guide.bindSliders pages already declare in markup.
 *
 * Hash format:  #s=<key>=<value>&<key2>=<value2>
 * Only fragments starting "s=" are parsed, so ordinary heading anchors
 * (#a-vector-is-an-arrow, #flips, ...) are never touched. Writes go
 * through history.replaceState, throttled to one per 150 ms with no
 * scroll or history-entry side effects.
 *
 * Restore (on init): each "key=value" is clamped to the slider's
 * [min, max] and snapped to its step grid from min, then the value is
 * set and a single 'input' event dispatched so the page's existing
 * Guide.bindSliders update redraws once. A re-entrancy flag stops that
 * synthetic dispatch from triggering a hash write. Bogus, missing or
 * non-numeric entries fail silently to the slider's default value.
 *
 * Copy link: init() binds every [data-copy-link] button on the page.
 * A click flushes any pending hash write, then copies location.href
 * via navigator.clipboard, falling back to a temporary textarea +
 * execCommand('copy'), then to prompt(). Outcomes are announced in
 * the [data-copy-live] region (aria-live="polite"): "Link copied" on
 * success. Pages style the button with the existing .g-btnrow rules.
 *
 * § anchors (#194): stampAnchors() appends one <a class="g-anchor">
 * (§ glyph, revealed on hover/focus-within) to each .g-step h2 that
 * carries an id (headings without ids get nothing, criterion 2).
 * Pages must stamp ids first (Guide.stampHeadingIds, #180) — anchors
 * follow the ids. Clicking copies the absolute URL + #id through the
 * same copy chain and announces "Link copied" via the page's
 * [data-copy-live] region if present; the href stays "#id" so the
 * native jump and manual copy work too. When neither the Clipboard
 * API nor execCommand is available the default anchor behaviour is
 * left alone (href still carries the fragment). The anchor CSS is
 * injected from here so guide.css (kit-median page weight) is untouched.
 *
 * Fullscreen (#193): fullscreen(wrapOrButton) puts the nearest .g-demo
 * (or a given element) into fullscreen via requestFullscreen; a page may
 * instead put [data-fullscreen] on a demo's .g-demo/.g-canvas-wrap — on
 * init() the file injects a keyboard-operable "Fullscreen" <button>
 * (aria-label="Fullscreen") into that element. Unsupported browsers get
 * no button and no errors. On fullscreenchange a window 'resize' event is
 * dispatched and Guide.repaintAll() runs (when loaded) so setupCanvas's
 * ResizeObserver / window-resize fallback resizes the canvas with HiDPI
 * preserved; exit restores the prior size the same way. No fit-to-screen
 * math here: callbacks that read setup.ctx must keep the Lesson guard
 * (if (!setup) return;) — the synchronous first resize() is unchanged.
 */
(function () {
  "use strict";
  var THROTTLE_MS = 150;
  var els = [];          // [{ el, key }]
  var timer = null;
  var restoring = false;

  function byKey(key) {
    for (var i = 0; i < els.length; i++) if (els[i].key === key) return els[i].el;
    return null;
  }

  function writeHash() {
    timer = null;
    if (!els.length) return;
    var parts = [];
    for (var i = 0; i < els.length; i++) {
      parts.push(encodeURIComponent(els[i].key) + "=" + encodeURIComponent(els[i].el.value));
    }
    var hash = "#s=" + parts.join("&");
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }

  function scheduleWrite() {
    if (restoring || timer !== null) return;
    timer = setTimeout(writeHash, THROTTLE_MS);
  }

  function flushWrite() {
    if (timer !== null) { clearTimeout(timer); timer = null; }
    writeHash();
  }

  function clampSnap(el, raw) {
    var v = parseFloat(raw);
    if (!isFinite(v)) return null;
    var min = parseFloat(el.min), max = parseFloat(el.max);
    if (isFinite(min) && v < min) v = min;
    if (isFinite(max) && v > max) v = max;
    var step = parseFloat(el.step);
    if (isFinite(step) && step > 0 && isFinite(min)) {
      v = min + Math.round((v - min) / step) * step;
      if (isFinite(max) && v > max) v = max;
      v = Math.round(v * 1e10) / 1e10;
    }
    return String(v);
  }

  function parseHash() {
    var h = location.hash || "";
    if (h.indexOf("#s=") !== 0) return null;
    var out = {}, body = h.slice(3), pairs = body.split("&");
    for (var i = 0; i < pairs.length; i++) {
      var eq = pairs[i].indexOf("=");
      if (eq < 1) continue;
      try {
        out[decodeURIComponent(pairs[i].slice(0, eq))] = decodeURIComponent(pairs[i].slice(eq + 1));
      } catch (e) { /* malformed escape: skip this pair silently */ }
    }
    return out;
  }

  function announce(msg) {
    var live = document.querySelector("[data-copy-live]");
    if (live) live.textContent = msg;
  }

  function copyLink(url) {
    flushWrite();
    var text = url || location.href;
    function done(ok) {
      announce(ok ? "Link copied" : "Copy this link from the dialog");
      return ok;
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) return done(true);
      try { window.prompt("Copy this link:", text); } catch (e) { /* nothing else to try */ }
      return done(false);
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return done(true); }, fallback);
    }
    return Promise.resolve(fallback());
  }

  // § anchors (#194). CSS ships in this lazy file (injected <style>) so
  // guide.css — loaded on every kit page — stays byte-identical.
  var ANCHOR_CSS =
    ".g-step h2{position:relative}" +
    ".g-anchor{position:absolute;right:-1.1em;top:0;font-size:.7em;line-height:1;" +
    "color:var(--c-accent-ink);text-decoration:none;opacity:0;pointer-events:none;" +
    "transition:opacity var(--dur-base,150ms)}" +
    ".g-step h2:hover .g-anchor,.g-step h2:focus-within .g-anchor,.g-anchor:focus-visible{" +
    "opacity:1;pointer-events:auto}";

  function stampAnchors() {
    var st = document.getElementById("g-anchor-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "g-anchor-style";
      st.textContent = ANCHOR_CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    var hs = document.querySelectorAll(".g-step h2[id]");
    Array.prototype.forEach.call(hs, function (h) {
      if (h.querySelector(".g-anchor")) return; // idempotent
      var a = document.createElement("a");
      a.className = "g-anchor";
      a.href = "#" + h.id;
      a.setAttribute("aria-label", "Copy link to " + (h.textContent || "").trim());
      a.textContent = "\u00A7";
      a.addEventListener("click", function (ev) {
        // Criterion 2: no copy machinery -> keep the native jump.
        var canCopy = (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) ||
          (typeof document.execCommand === "function");
        if (!canCopy) return;
        ev.preventDefault();
        var url = location.href.split("#")[0] + "#" + h.id;
        // Keep any live #s= demo state out of a bare fragment or vice versa:
        // the anchor URL is absoluteURL#id verbatim (criterion 1).
        copyLink(url);
      });
      h.appendChild(a);
    });
  }

  // Fullscreen (#193). Lives here (lazy) not in guide-core.js so
  // guide.css/guide-core.js median bytes stay untouched (#232 headroom).
  var FS_CSS =
    ".g-demo:fullscreen,.g-canvas-wrap:fullscreen{background:var(--color-surface);}" +
    ".g-demo:fullscreen .g-canvas-wrap canvas,.g-canvas-wrap:fullscreen canvas{" +
    "max-width:100%;max-height:calc(100vh - 6rem);width:auto}" +
    ".g-fs-btn{margin-top:var(--space-2,8px)}";

  function fsSupported(el) {
    return !!(el && typeof el.requestFullscreen === "function");
  }

  function findWrap(arg) {
    var el = arg;
    if (!el || typeof el !== "object") return null;
    if (el.nodeType !== 1) return null;
    if (el.classList && (el.classList.contains("g-demo") || el.classList.contains("g-canvas-wrap"))) return el;
    var w = el.closest && el.closest(".g-demo, .g-canvas-wrap");
    if (w) return w;
    var d = el.querySelector && el.querySelector(".g-demo, .g-canvas-wrap");
    return d || null;
  }

  function dispatchResize() {
    window.dispatchEvent(new Event("resize"));
    if (window.Guide && typeof window.Guide.repaintAll === "function") window.Guide.repaintAll();
  }

  function fullscreen(arg) {
    var wrap = findWrap(arg);
    if (!wrap || !fsSupported(wrap)) return false;
    try {
      var r = wrap.requestFullscreen();
      if (r && typeof r.catch === "function") r.catch(function () { /* denied: no throw to page */ });
    } catch (e) { return false; }
    return true;
  }

  function bindFullscreen() {
    var targets = document.querySelectorAll("[data-fullscreen]");
    if (!targets.length) return;
    var st = document.getElementById("g-fs-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "g-fs-style";
      st.textContent = FS_CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    Array.prototype.forEach.call(targets, function (wrap) {
      if (!fsSupported(wrap)) return; // unsupported: no button, zero errors (#193)
      if (wrap.querySelector(".g-fs-btn")) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "g-fs-btn";
      btn.setAttribute("aria-label", "Fullscreen");
      btn.textContent = "Fullscreen";
      btn.addEventListener("click", function () { fullscreen(wrap); });
      wrap.appendChild(btn);
    });
  }

  function init(ids) {
    els = [];
    (ids || []).forEach(function (id) {
      var el = (typeof id === "string") ? document.getElementById(id) : id;
      if (!el) return;
      var key = el.getAttribute("data-share") || el.id || el.name;
      if (!key) return;
      els.push({ el: el, key: key });
      el.addEventListener("input", scheduleWrite);
    });

    var values = parseHash();
    if (values) {
      restoring = true;
      try {
        els.forEach(function (item) {
          if (!(item.key in values)) return;
          var snapped = clampSnap(item.el, values[item.key]);
          if (snapped === null) return;
          item.el.value = snapped;
          item.el.dispatchEvent(new Event("input"));
        });
      } finally {
        restoring = false;
      }
    }

    bindFullscreen();
    var btns = document.querySelectorAll("[data-copy-link]");
    Array.prototype.forEach.call(btns, function (btn) {
      btn.addEventListener("click", function () { copyLink(); });
    });
  }

  if (!window.__gsFsBound) {
    window.__gsFsBound = true;
    document.addEventListener("fullscreenchange", dispatchResize);
  }

  window.GuideShare = { init: init, copyLink: copyLink, stampAnchors: stampAnchors, fullscreen: fullscreen };
})();
