"use strict";
/*
 * Glossary filter for /glossary/ (#191). Loaded ONLY on that page
 * (defer). The page ships the full static grouped list (JS-off page);
 * this script only hides/shows it in place — nodes are never removed,
 * hidden groups (heading + series link + list) collapse with their
 * entries, and the aria-live status announces the visible count.
 * Matching is a case-insensitive substring test on each term's
 * [data-term] value (lowercased at build time from the term text).
 * No fetch, no storage: the list itself is the index.
 */
(function () {
  var form = document.getElementById("glossary-filter-form");
  var input = document.getElementById("glossary-filter-input");
  var status = document.getElementById("glossary-filter-status");
  var list = document.getElementById("glossary-index-list");
  if (!form || !input || !list) return;

  var terms = Array.prototype.slice.call(list.querySelectorAll("[data-glo-term]"));
  var groups = {};
  terms.forEach(function (li) {
    var key = li.getAttribute("data-term-group") || "";
    if (!groups[key]) groups[key] = [];
    groups[key].push(li);
  });
  var groupEls = {};
  Object.keys(groups).forEach(function (key) {
    groupEls[key] = list.querySelectorAll('[data-glo-group="' + key + '"]');
  });

  function setHidden(el, hidden) {
    if (hidden) el.setAttribute("hidden", "");
    else el.removeAttribute("hidden");
  }

  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    terms.forEach(function (li) {
      var ok = q === "" || (li.getAttribute("data-term") || "").indexOf(q) !== -1;
      setHidden(li, !ok);
      if (ok) shown++;
    });
    Object.keys(groups).forEach(function (key) {
      var any = groups[key].some(function (li) { return !li.hasAttribute("hidden"); });
      Array.prototype.forEach.call(groupEls[key] || [], function (el) { setHidden(el, !any); });
    });
    if (q === "") {
      status.textContent = terms.length + " terms from 8 glossaries. Type to filter.";
    } else if (shown === 0) {
      status.textContent = "No terms match \u201C" + input.value.trim() + "\u201D.";
    } else {
      status.textContent = shown + (shown === 1 ? " term matches " : " terms match ") +
        "\u201C" + input.value.trim() + "\u201D.";
    }
  }

  input.addEventListener("input", apply);
  form.addEventListener("submit", function (ev) { ev.preventDefault(); apply(); });
})();
