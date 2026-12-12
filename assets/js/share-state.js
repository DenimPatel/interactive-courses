/* share-state.js — opt-in shareable demo state (#184, lazy-loaded).
 *
 * window.GuideShare = { init(ids), copyLink() }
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

  function copyLink() {
    flushWrite();
    var url = location.href;
    function done(ok) {
      announce(ok ? "Link copied" : "Copy this link from the dialog");
      return ok;
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) return done(true);
      try { window.prompt("Copy this link:", url); } catch (e) { /* nothing else to try */ }
      return done(false);
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(url).then(function () { return done(true); }, fallback);
    }
    return Promise.resolve(fallback());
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

    var btns = document.querySelectorAll("[data-copy-link]");
    Array.prototype.forEach.call(btns, function (btn) {
      btn.addEventListener("click", function () { copyLink(); });
    });
  }

  window.GuideShare = { init: init, copyLink: copyLink };
})();
