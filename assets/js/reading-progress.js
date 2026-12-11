/* reading-progress.js (#178). Store: localStorage["ic:reading:v1"] =
   { v:1, last:"<permalink>", visited:{ "<permalink>":{ts:<ms>,frac:0..1} } }
   #178 sole writer of last/visited; #179 adds frac (starts 0); #189/#190 read.
   Records only on a series part (ribbon pill aria-current="page"); hubs/home/404
   never set last. Hrefs keep the baseurl. Defensive: try/catch, corrupt forgotten. */
(function (window, document) {
 'use strict';
 var KEY = 'ic:reading:v1';
 function rec(v){return!!v&&typeof v==='object'&&!Array.isArray(v);}
 function load(){
 var s = { v: 1, last: null, visited: {} }, raw = null, p = null;
 try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
 if (raw === null) return s;
 try { p = JSON.parse(raw); } catch (e) { return s; }
 if (!p || p.v !== 1 || !rec(p.visited)) return s;
 s.last = typeof p.last === 'string' && p.last ? p.last : null;
 Object.keys(p.visited).forEach(function (k) {
 var e = p.visited[k];
 if (!rec(e)) return;
 s.visited[k] = { ts: typeof e.ts === 'number' && isFinite(e.ts) ? e.ts : 0,
 frac: typeof e.frac === 'number' && isFinite(e.frac) ? Math.min(1, Math.max(0, e.frac)) : 0 };
 });
 return s;
 }
 function record(p){
 if (typeof p !== 'string' || !p) return;
 var s = load(), prev = s.visited[p];
 s.visited[p] = { ts: Date.now(), frac: prev ? prev.frac : 0 };
 s.last = p;
 try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
 }
 window.ICReading = { KEY: KEY, load: load, record: record };
 function init(){
 var m = document.querySelector('#series-nav-list a[aria-current="page"]');
 if (m && m.getAttribute('data-part-title') && m.getAttribute('href')) record(m.getAttribute('href'));
 var card = document.getElementById('ic-continue-card');
 if (card) {
 var last = load().last;
 var t = last ? document.querySelector('#ic-part-titles [data-permalink="' + last.replace(/"/g, '') + '"]') : null;
 if (last && t) {
 card.hidden = false;
 var link = card.querySelector('a');
 if (link) {
 link.setAttribute('href', last);
 var tt = card.querySelector('[data-continue-title]');
 if (tt) tt.textContent = t.getAttribute('data-part-title') || last;
 }
 }
 }
 var cards = document.querySelectorAll('.card-grid a[data-permalink]');
 if (cards.length) {
 var st = load();
 cards.forEach(function (a) {
 if (!Object.prototype.hasOwnProperty.call(st.visited, a.getAttribute('data-permalink'))) return;
 var tag = document.createElement('span');
 tag.className = 'card-visited-tag'; tag.textContent = 'Visited';
 a.appendChild(tag);
 });
 }
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
 else init();
})(window, document);
