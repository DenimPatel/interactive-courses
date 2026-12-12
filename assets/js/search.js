"use strict";
/*
 * Site search for /search/ (#177).
 *
 * The index is build-generated from _data/series/*.yml by the Liquid
 * template at assets/data/search-index.json (rendered to
 * /assets/data/search-index.json). Shape, per entry:
 *   {title, short, num (null for appendix), url, series, blurb}
 * where url already carries the baseurl (relative_url) and is used as the
 * result href verbatim. Scope: all `parts:` + `appendix:` entries in
 * _data/series/*.yml (hubs excluded). Guard #237 compares index urls
 * against _data permalinks — keep that shape stable.
 *
 * Loaded ONLY on /search/ (defer). No localStorage, no external request:
 * the single fetch is the local index. A failed fetch leaves the no-JS
 * fallback listing on the page untouched.
 */
(function () {
  var form = document.getElementById("site-search-form");
  var input = document.getElementById("site-search-input");
  var results = document.getElementById("site-search-results");
  var status = document.getElementById("site-search-status");
  var fallback = document.getElementById("site-search-fallback");
  var indexUrl = window.SEARCH_INDEX_URL;
  if (!form || !input || !results || !indexUrl) return;

  var INDEX = null;

  function haystack(e) {
    return (e.title + " " + e.short + " " + e.num + " " + e.url + " " +
      e.series + " " + e.blurb).toLowerCase();
  }

  function matches(e, terms) {
    var h = haystack(e);
    for (var i = 0; i < terms.length; i++) {
      if (h.indexOf(terms[i]) === -1) return false;
    }
    return true;
  }

  function entryHtml(e) {
    return '<li><a class="card" style="text-decoration:none;color:inherit" href="' + e.url + '">' +
      '<div class="card-kicker">' + e.series + " · " + e.short + "</div>" +
      '<div class="card-title">' + e.title + "</div>" +
      '<p class="card-body">' + e.blurb + "</p></a></li>";
  }

  function render(list, query) {
    if (query === "") {
      results.innerHTML = "";
      results.hidden = true;
      if (fallback) fallback.hidden = false;
      status.textContent = INDEX ? INDEX.length + " parts and references listed below." : "";
      return;
    }
    if (fallback) fallback.hidden = true;
    results.hidden = false;
    if (list.length === 0) {
      results.innerHTML = '<li class="site-search-empty">No parts match \u201C' +
        query + '\u201D. Try fewer words, or browse the full listing below.</li>';
      status.textContent = "No matches for " + query + ".";
      return;
    }
    results.innerHTML = list.map(entryHtml).join("");
    status.textContent = list.length +
      (list.length === 1 ? " match" : " matches") + " for " + query + ".";
  }

  function onInput() {
    var q = input.value.trim().toLowerCase();
    if (q === "") { render([], ""); return; }
    if (!INDEX) return;
    var terms = q.split(/\s+/).filter(Boolean);
    render(INDEX.filter(function (e) { return matches(e, terms); }), input.value.trim());
  }

  input.addEventListener("input", onInput);
  form.addEventListener("submit", function (ev) { ev.preventDefault(); onInput(); });

  fetch(indexUrl).then(function (r) {
    if (!r.ok) throw new Error("index " + r.status);
    return r.json();
  }).then(function (data) {
    INDEX = data;
    status.textContent = INDEX.length + " parts and references. Type to search.";
    onInput();
  }).catch(function () { /* fallback listing stays */ });
})();
