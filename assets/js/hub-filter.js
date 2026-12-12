/* hub-filter.js (#192). Live filter + sort for hub card grids.
   Progressive enhancement: the controls ship [hidden] and this script is
   the only thing that reveals them, so a no-JS reader gets every card in
   YAML (DOM) order and never sees an inert control. Filtering NEVER
   removes nodes (display:none on the whole card), so #189 badge elements
   living inside a card are untouched and reappear with the card. Sorting
   reorders whole card nodes WITHIN their own grid container only — on
   section hubs the per-series grouping (and its headings) is preserved.
   Default sort restores the original DOM order exactly.
   Search matches the card's full text (short + title + blurb), so a query
   like "eigen" finds parts by title or by what the blurb promises.
   No form => no-op. Corrupt/absent DOM => no-op, no errors. */
(function (window, document) {
'use strict';
function norm(s) { return (s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function titleOf(card) {
  var t = card.querySelector('.card-title, h3');
  return norm(t ? t.textContent : card.textContent);
}
function init() {
  var form = document.querySelector('[data-hub-filter]');
  if (!form) return;
  var input = form.querySelector('input[type="search"], input[type="text"]');
  var select = form.querySelector('select');
  var count = form.querySelector('[data-hub-count]');
  var cards = Array.prototype.slice.call(
    document.querySelectorAll('.card-grid > .card, .hub-grid > .hub-card'));
  if (!input || !select || !cards.length) return;
  var items = cards.map(function (el, i) {
    return { el: el, box: el.parentElement, key: norm(el.textContent), title: titleOf(el), idx: i };
  });
  var boxes = [];
  items.forEach(function (it) { if (boxes.indexOf(it.box) === -1) boxes.push(it.box); });
  function apply() {
    var q = norm(input.value), shown = 0;
    boxes.forEach(function (box) {
      var any = false;
      items.forEach(function (it) {
        if (it.box !== box) return;
        var ok = !q || it.key.indexOf(q) !== -1;
        it.el.style.display = ok ? '' : 'none';
        if (ok) { shown++; any = true; }
      });
      box.style.display = any ? '' : 'none';
    });
    if (count) count.textContent = shown + ' of ' + items.length + ' parts shown';
  }
  function sort() {
    var az = select.value === 'az';
    boxes.forEach(function (box) {
      var inBox = items.filter(function (it) { return it.box === box; });
      inBox.sort(function (a, b) {
        if (az && a.title !== b.title) return a.title < b.title ? -1 : 1;
        return a.idx - b.idx;
      });
      inBox.forEach(function (it) { box.appendChild(it.el); });
    });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  input.addEventListener('input', apply);
  select.addEventListener('change', function () { sort(); apply(); });
  apply();
  form.hidden = false;
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
window.ICHubFilter = { norm: norm, titleOf: titleOf };
})(window, document);
