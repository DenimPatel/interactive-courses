/* hub-progress.js (#189). READ-ONLY hub progress surfaces.
   Renders, into empty [data-progress-slot] spans on hub cards:
     - a quiz badge "x/y answered" (+ .is-done when complete) from
       guide:quiz:v1 — totals absent (never-quizzed part) => NO badge.
     - a "Visited" tag from ic:reading:v1.visited[data-permalink]
       (skipped when reading-progress.js already added one, #178).
     - a per-series line "[data-series-line]" => "n of m parts complete",
       complete = answered >= total && total > 0 (matches guide-quiz.js
       badge's done state); m comes from the markup, never the store.
   pageId keying: guide-quiz.js stores answers/totals under
   window.__GUIDE_PAGE_ID__ = page.permalink VERBATIM (no baseurl), so hub
   cards carry the raw permalink in data-page-id; the reading store is
   keyed by the href (baseurl-prefixed), kept in data-permalink.
   NEVER writes either store. Corrupt/missing/throwing storage => empty
   state, no badges, no errors. No slots => nothing rendered. */
(function (window, document) {
'use strict';
var QUIZ_KEY = 'guide:quiz:v1', READ_KEY = 'ic:reading:v1';
function rec(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
function loadQuiz() {
  var s = { answers: {}, totals: {} }, raw = null, p = null;
  try { raw = window.localStorage.getItem(QUIZ_KEY); } catch (e) { raw = null; }
  if (raw === null) return s;
  try { p = JSON.parse(raw); } catch (e) { return s; }
  if (!rec(p)) return s;
  if (rec(p.answers)) s.answers = p.answers;
  if (rec(p.totals)) s.totals = p.totals;
  return s;
}
function loadRead() {
  var s = { last: null, visited: {} }, raw = null, p = null;
  try { raw = window.localStorage.getItem(READ_KEY); } catch (e) { raw = null; }
  if (raw === null) return s;
  try { p = JSON.parse(raw); } catch (e) { return s; }
  if (!rec(p) || p.v !== 1 || !rec(p.visited)) return s;
  s.last = typeof p.last === 'string' && p.last ? p.last : null;
  s.visited = p.visited;
  return s;
}
function partState(quiz, pid) {
  if (typeof pid !== 'string' || !pid) return null;
  var total = quiz.totals[pid];
  if (typeof total !== 'number' || !isFinite(total) || total <= 0) return null;
  total = Math.floor(total);
  var answered = 0, complete = 0;
  if (rec(quiz.answers[pid])) {
    var a = quiz.answers[pid];
    Object.keys(a).forEach(function (qid) {
      answered++;
      if (rec(a[qid]) && a[qid].correct === true) complete++;
    });
  }
  return { pid: pid, answered: answered, total: total, complete: complete, done: answered >= total };
}
function lineText(done, total) {
  return done + ' of ' + total + ' parts complete';
}
function init() {
  var quiz = loadQuiz(), read = loadRead();
  var bySeries = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-page-id]'), function (card) {
    var st = partState(quiz, card.getAttribute('data-page-id'));
    var slot = card.querySelector('[data-progress-slot]');
    if (st && slot) {
      var badge = document.createElement('span');
      badge.className = 'card-quiz-badge' + (st.done ? ' is-done' : '');
      badge.textContent = st.answered + '/' + st.total + ' answered';
      slot.appendChild(badge);
      var sid = card.getAttribute('data-series-id');
      if (sid && st.done) bySeries[sid] = (bySeries[sid] || 0) + 1;
    }
    var dp = card.getAttribute('data-permalink');
    if (slot && dp && Object.prototype.hasOwnProperty.call(read.visited, dp) &&
        rec(read.visited[dp]) && !card.querySelector('.card-visited-tag')) {
      var tag = document.createElement('span');
      tag.className = 'card-visited-tag';
      tag.textContent = 'Visited';
      slot.appendChild(tag);
    }
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-series-line]'), function (el) {
    var sid = el.getAttribute('data-series-line');
    var total = parseInt(el.getAttribute('data-series-total'), 10);
    if (!sid || !isFinite(total) || total <= 0) return;
    el.textContent = lineText(bySeries[sid] || 0, total);
    el.hidden = false;
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
window.ICHubProgress = { QUIZ_KEY: QUIZ_KEY, READ_KEY: READ_KEY, loadQuiz: loadQuiz, loadRead: loadRead, partState: partState, lineText: lineText };
})(window, document);
