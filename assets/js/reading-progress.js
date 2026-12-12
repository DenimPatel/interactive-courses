/* reading-progress.js (#178+#179). Store: ["ic:reading:v1"]={v:1,last,visited:{p:{ts,frac}}}.
   #178 records visited/last; #179 writes frac throttled ~1/s (+scrollend/hidden/pagehide,
   never per-event), restores frac*maxScroll on revisit unless #fragment wins, sets
   history.scrollRestoration='manual', drives the nav bar + sr "x% through this part".
   frac=scrollY/(docH-vpH) clamped 0..1; range<=0 at top=0 else 1, never restores.
   Parts only (ribbon aria-current); hubs/home/404 never set last. Storage guarded.
   #190 (read-only): top-3 visited by ts cloned from title bank. */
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
 function save(s){
 try { window.localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
 }
 function record(p){
 if (typeof p !== 'string' || !p) return;
 var s = load(), prev = s.visited[p];
 s.visited[p] = { ts: Date.now(), frac: prev ? prev.frac : 0 };
 s.last = p;
 save(s);
 }
 function setFrac(p, f){
 if (typeof p !== 'string' || !p || typeof f !== 'number' || !isFinite(f)) return;
 var s = load(), e = s.visited[p], v = Math.min(1, Math.max(0, f));
 if (!e) { s.visited[p] = { ts: Date.now(), frac: v }; }
 else if (e.frac !== v) e.frac = v;
 else return;
 save(s);
 }
 window.ICReading = { KEY: KEY, load: load, record: record, setFrac: setFrac };
 function progress(){
 var el = document.documentElement;
 var max = (el.scrollHeight || document.body.scrollHeight) - window.innerHeight;
 var y = window.scrollY || el.scrollTop || 0;
 if (max <= 0) return y > 0 ? 1 : 0;
 return Math.min(1, Math.max(0, y / max));
 }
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
 var recent = document.getElementById('ic-recent');
 if (recent) {
 var grid = recent.querySelector('.ic-recent-grid');
 if (grid) {
 var vis = load().visited;
 var keys = Object.keys(vis).sort(function (a, b) { return vis[b].ts - vis[a].ts; });
 for (var i = 0; i < keys.length && grid.children.length < 3; i++) {
 var src = document.querySelector('#ic-part-titles [data-permalink="' + keys[i].replace(/"/g, '') + '"]');
 if (!src) continue;
 grid.appendChild(src.cloneNode(true));
 }
 if (grid.children.length) recent.hidden = false;
 }
 }
 var fill = document.getElementById('ic-progress-fill');
 var sr = document.getElementById('ic-progress-text');
 var topBtn = document.getElementById('ic-top');
 function showTop(){
 if (topBtn) topBtn.hidden = !(window.scrollY > window.innerHeight);
 }
 if (topBtn) {
 topBtn.addEventListener('click', function () {
 var reduced = document.documentElement.getAttribute('data-pref-motion') === 'reduced' ||
 window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 window.scrollTo({ top: 0, left: 0, behavior: reduced ? 'instant' : 'smooth' });
 });
 showTop();
 }
 var part = null;
 var plink = document.querySelector('#series-nav-list a[aria-current="page"]');
 if (plink && plink.getAttribute('data-part-title')) part = plink.getAttribute('href');
 var ticking = false, lastWrite = 0, dirty = false, timer = null, lastPct = -1;
 function paint(writeSr){
 var f = progress(), pct = Math.round(f * 100);
 if (fill) fill.style.width = pct + '%';
 if (writeSr && sr && pct !== lastPct) { sr.textContent = pct + '% through this part'; lastPct = pct; }
 return f;
 }
 function write(f){
 if (part) setFrac(part, f);
 lastWrite = Date.now();
 paint(true);
 }
 function flush(){
 ticking = false;
 showTop();
 var f = progress();
 if (fill) fill.style.width = Math.round(f * 100) + '%';
 if (!part) return;
 if (dirty) {
 dirty = false;
 if (Date.now() - lastWrite >= 1000) { write(f); return; }
 if (!timer) timer = window.setTimeout(function () { timer = null; write(progress()); }, 1000 - (Date.now() - lastWrite));
 }
 }
 function onScroll(){
 if (!fill && !sr && !part && !topBtn) return;
 dirty = true;
 if (!ticking) { ticking = true; window.requestAnimationFrame(flush); }
 }
 window.addEventListener('scroll', onScroll, { passive: true });
 function onDone(){
 if (timer) { window.clearTimeout(timer); timer = null; }
 if (part) { var f = progress(); if (fill) fill.style.width = Math.round(f * 100) + '%'; write(f); }
 else paint(true);
 }
 document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') onDone(); });
 window.addEventListener('pagehide', onDone);
 if ('onscrollend' in window) window.addEventListener('scrollend', onDone);
 window.addEventListener('resize', onScroll);
 if (part && !window.location.hash && 'scrollRestoration' in history) {
 try { history.scrollRestoration = 'manual'; } catch (e) {}
 var stored = load().visited[part];
 if (stored && stored.frac > 0) {
 var cap = function () {
 var el = document.documentElement;
 var max = (el.scrollHeight || document.body.scrollHeight) - window.innerHeight;
 if (max > 0) {
 var want = Math.min(1, Math.max(0, stored.frac)) * max;
 if (Math.abs((window.scrollY || 0) - want) > 2) window.scrollTo({ top: want, left: 0, behavior: 'instant' });
 }
 };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cap);
 else cap();
 }
 }
 paint(true);
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
 else init();
})(window, document);
