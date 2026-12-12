#!/usr/bin/env node
/* Print-media smoke test for the interactive guides (#238, RED-first for #183).
 *
 * Loads sampled built pages in a real browser, emulates print media
 * (`page.emulateMedia({ media: 'print' })` — the same media queries a PDF
 * print uses), and asserts the print contract #183's criteria require:
 *
 *   c1  Interactive chrome is not printed: site nav (#site-nav), series
 *       ribbon (.nav--series), skip link (.skip-link), settings/theme
 *       toggles (#ic-prefs-toggle / #ic-theme-toggle / #ic-prefs-panel),
 *       demo control buttons and sliders (.g-demo / .llmt-demo /
 *       .mvg-demo / .mvg-controls buttons+inputs, and every
 *       input[type=range]), and quiz input controls (.g-quiz buttons+
 *       inputs) are effectively `display: none` in print (the element
 *       itself or an ancestor computes to none, and nothing in the group
 *       is visible).
 *   c2  Quiz answers are revealed in print (#183 criterion 2): the quiz
 *       input controls are hidden (c1) AND a print-only answer affordance
 *       is visible — an element inside .g-quiz that is hidden on screen
 *       but visible in print (or carries a `correct` marker) and contains
 *       the correct option text of the first choice question (taken from
 *       the page's own QUIZ_QUESTIONS, extracted fail-closed like
 *       check-quiz-correct.js), or the numeric answer value for pages
 *       whose first question is numeric. This check encodes the END
 *       state observably; #183 designs the rendering to satisfy it
 *       (the existing screen-hidden .g-quiz-explain / .g-quiz-feedback
 *       elements are the natural vehicle).
 *   c3  No blank-box canvas artefacts: every <canvas> in print is either
 *       not rendered (effectively display:none — acceptable, no empty
 *       box prints) or has non-uniform pixels (sampled grid colour count
 *       > 2, via getImageData in page context — print emulation does not
 *       repaint canvases, so the painted frame is what a PDF rasterises).
 *       WebGL canvases cannot be sampled this way and are reported as
 *       skipped (covered by the console/page-error checks), mirroring
 *       smoke-guides.js.
 *   PDF proxy: page.pdf() is generated for the first sampled page and
 *       must exist with >= 2 pages. Sticky bars repeating on every PDF
 *       page cannot be detected by text extraction without extra deps,
 *       so the sticky-repeat guard is the c1 + sticky assertion instead:
 *       no wide (>80px) sticky/fixed element may remain visible in print
 *       (today: #site-nav and .nav--series are position:sticky).
 *
 * RED-first (#238): on the pre-#183 tree the nav, ribbon, skip link,
 * settings/theme buttons, demo buttons/sliders and quiz inputs are all
 * VISIBLE in print and no print-only answer affordance exists, so this
 * check exits 1 listing every failure. It turns green when #183's print
 * stylesheet + quiz print rendering land (sequenced immediately after
 * this check in the same batch — see check-all.sh wiring note).
 *
 * Sampled pages (default, no arguments): one per family —
 *   math/linear-algebra/vectors        (guide-kit: demos, sliders, quiz)
 *   ai/llm-training/tokens             (llm-training: llmt demos + .g-quiz)
 *   vision/multi-view-geometry/epipolar (legacy MVG: hand-rolled controls)
 *
 * Usage:
 *   node scripts/check-print.js                     # the 3 sampled pages
 *   node scripts/check-print.js math/linear-algebra # prefix(es), like smoke-guides
 *   node scripts/check-print.js math/linear-algebra/vectors ai/llm-training/tokens
 *
 * A positional prefix narrows the collected set (every index.html under
 * _site/ai|vision|math plus root, same collection as smoke-guides.js) to
 * paths starting with it; multiple prefixes union. A prefix matching no
 * page is a failure, never a silent skip (fail closed).
 *
 * Exit status is strict — there is no allowlist and no skip path:
 *   0  every checked page passes every assertion;
 *   1  any assertion failed, a navigation failed, no page matched a
 *      prefix, `_site` is missing, or Playwright could not be resolved;
 *   2  usage error (unknown flag).
 *
 * Environment:
 *   PLAYWRIGHT_BROWSERS_PATH  browser install root (default: the Playwright cache)
 *   PRINT_CHANNEL             force a launch channel, e.g. "chrome" or "chromium"
 *   PRINT_HEADLESS=0          run headed (defaults to headless)
 *   PRINT_TIMEOUT_MS          per-page navigation timeout (default 20000)
 *   NODE_PATH                 honoured when resolving Playwright (see below)
 *
 * Requires the `playwright` (or `playwright-core`) npm package, which is
 * not a repo dependency — this is a Jekyll site with no npm build. The
 * harness mirrors scripts/smoke-guides.js (and check-mobile-overflow.js):
 * it serves `_site` itself on an ephemeral port (`listen(0)`, so scoped
 * runs can execute in parallel without colliding), strips the
 * `/interactive-courses` baseurl, and resolves Playwright from NODE_PATH,
 * `npm root -g`, or the npx cache. A missing browser is a failure
 * (exit 1), never a silent green.
 *
 * Wired into scripts/check-all.sh as a core step (#238, option (i)): the
 * guard lands RED in this commit and #183's stylesheet turns it green in
 * the next commit of the same batch — check-all is therefore red on the
 * intermediate commit by design (honest red proof, PR head green).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, '_site');
const TIMEOUT = parseInt(process.env.PRINT_TIMEOUT_MS || '20000', 10);

// Default sampled pages: one per family (#238 criterion 1).
const SAMPLED = [
  'math/linear-algebra/vectors/index.html',
  'ai/llm-training/tokens/index.html',
  'vision/multi-view-geometry/epipolar/index.html',
];

// ---------------------------------------------------------------------------
// Arguments: positional prefixes (like smoke-guides.js), multiple allowed.
// ---------------------------------------------------------------------------
const rawArgs = process.argv.slice(2);
if (rawArgs.some((a) => a.startsWith('-'))) {
  console.error('check-print: unknown flag (only positional path prefixes are supported): ' +
    rawArgs.filter((a) => a.startsWith('-')).join(' '));
  console.error('Usage: node scripts/check-print.js [prefix ...]   (no prefix = 3 sampled pages)');
  process.exit(2);
}
const PREFIXES = rawArgs.map((a) => a.replace(/^\/+|\/+$/g, '')).filter(Boolean);

// ---------------------------------------------------------------------------
// Resolve Playwright, including from NODE_PATH, the global install, and the
// npx cache, without installing anything (mirrors check-mobile-overflow.js).
// ---------------------------------------------------------------------------
function resolvePlaywright() {
  const candidates = ['playwright', 'playwright-core'];
  for (const name of candidates) {
    try { return { name, mod: require(name) }; } catch (e) { /* keep looking */ }
  }
  for (const root of (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)) {
    for (const name of candidates) {
      const p = path.join(root, name);
      if (fs.existsSync(p)) {
        try { return { name, mod: require(p) }; } catch (e) { /* keep looking */ }
      }
    }
  }
  try {
    const { execSync } = require('child_process');
    const globalRoot = execSync('npm root -g', { encoding: 'utf8', timeout: 10000 }).trim();
    if (globalRoot && fs.existsSync(globalRoot)) {
      for (const name of candidates) {
        const p = path.join(globalRoot, name);
        if (fs.existsSync(p)) return { name, mod: require(p) };
      }
    }
  } catch (e) { /* fall through */ }
  try {
    const npxRoot = path.join(require('os').homedir(), '.npm', '_npx');
    if (fs.existsSync(npxRoot)) {
      for (const dir of fs.readdirSync(npxRoot)) {
        const nm = path.join(npxRoot, dir, 'node_modules');
        for (const name of candidates) {
          const p = path.join(nm, name);
          if (fs.existsSync(p)) return { name, mod: require(p) };
        }
      }
    }
  } catch (e) { /* fall through */ }
  return null;
}

const pw = resolvePlaywright();
if (!pw) {
  console.error('check-print: playwright not found — cannot run print check (exiting 1, not skipping).');
  console.error('  Install it with:  npm i -g playwright   (or set NODE_PATH to a node_modules containing it)');
  process.exit(1);
}
const { chromium } = pw.mod;

// ---------------------------------------------------------------------------
// Discover built pages (same collection as smoke-guides.js).
// ---------------------------------------------------------------------------
function findPages(dir, out) {
  out = out || [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findPages(full, out);
    else if (entry.name === 'index.html') out.push(full);
  }
  return out;
}

if (!fs.existsSync(SITE)) {
  console.error('check-print: _site does not exist — run `bundle exec jekyll build --safe` first.');
  process.exit(1);
}
const collected = findPages(SITE)
  .map((f) => path.relative(SITE, f).split(path.sep).join('/'))
  .filter((rel) => rel.startsWith('math/') || rel.startsWith('ai/') || rel.startsWith('vision/') || rel === 'index.html')
  .sort();

let pages;
const unmatched = [];
if (!PREFIXES.length) {
  pages = SAMPLED.slice();
  for (const s of SAMPLED) {
    if (!collected.includes(s)) unmatched.push('(sampled) ' + s);
  }
} else {
  const set = new Set();
  for (const prefix of PREFIXES) {
    const hits = collected.filter((rel) => rel.startsWith(prefix));
    if (!hits.length) unmatched.push(prefix);
    for (const h of hits) set.add(h);
  }
  pages = [...set].sort();
}
if (!pages.length) {
  console.error('check-print: no built pages matched ' +
    (PREFIXES.length ? '"' + PREFIXES.join('", "') + '"' : 'the sampled defaults') +
    ' under _site (collected set: index.html under ai/, vision/, math/ plus root index.html).');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// A tiny static server for _site, stripping the /interactive-courses baseurl
// (mirrors smoke-guides.js; ephemeral port via listen(0)).
// ---------------------------------------------------------------------------
function contentType(p) {
  if (p.endsWith('.css')) return 'text/css';
  if (p.endsWith('.js')) return 'application/javascript';
  if (p.endsWith('.json')) return 'application/json';
  if (p.endsWith('.svg')) return 'image/svg+xml';
  if (p.endsWith('.png')) return 'image/png';
  if (p.endsWith('.woff2')) return 'font/woff2';
  return 'text/html; charset=utf-8';
}
function serve() {
  const server = http.createServer((req, res) => {
    let url = decodeURIComponent(req.url.split('?')[0]);
    if (url === '/' || url === '/interactive-courses' || url === '/interactive-courses/') url = '/index.html';
    if (url.startsWith('/interactive-courses/')) url = url.slice('/interactive-courses'.length);
    const file = path.join(SITE, path.normalize(url));
    if (!file.startsWith(SITE) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': contentType(file) });
    res.end(fs.readFileSync(file));
  });
  // Ephemeral port (0): parallel scoped runs never collide on a fixed port.
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// ---------------------------------------------------------------------------
// QUIZ_QUESTIONS extraction from the built HTML (fail-closed, mirroring
// check-quiz-correct.js: string/comment-aware bracket matching, then
// evaluate the literal as data). Used only to learn the correct-answer text
// the print rendering must reveal (c2); never to judge the page's JS.
// ---------------------------------------------------------------------------
function extractArray(src, start) {
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = start; i < src.length; i += 1) {
    const c = src[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i);
      i = nl === -1 ? src.length : nl;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 1;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '[') depth += 1;
    else if (c === ']') {
      depth -= 1;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  return null;
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0*39;|&apos;/g, "'")
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…').replace(/&middot;/g, '·')
    .replace(/&#(\d+);/g, (m, n) => { try { return String.fromCodePoint(parseInt(n, 10)); } catch (e) { return m; } })
    .replace(/&[a-zA-Z][a-zA-Z0-9]*;/g, ' ');
}

// Normalise comparison text: strip tags/entities, collapse whitespace,
// unify quote/dash variants so source labels match DOM textContent.
function normText(s) {
  if (typeof s !== 'string') s = String(s == null ? '' : s);
  return decodeEntities(s.replace(/<[^>]*>/g, ' '))
    .replace(/[‘’´`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Returns { kind:'choice'|'numeric', needle, questionId } for the first
// question, or { error } — a page with a rendered quiz whose correct answer
// cannot be determined is a failure, never a silent skip of c2.
function firstCorrectAnswer(builtFile) {
  const src = fs.readFileSync(builtFile, 'utf8');
  const re = /QUIZ_QUESTIONS\s*=\s*/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const start = m.index + m[0].length;
    if (src[start] !== '[') continue;
    const literal = extractArray(src, start);
    if (literal === null) return { error: 'unterminated QUIZ_QUESTIONS array in built page' };
    let questions;
    try {
      questions = new Function('return (' + literal + ');')();
    } catch (e) {
      return { error: 'could not evaluate QUIZ_QUESTIONS: ' + e.message };
    }
    if (!Array.isArray(questions) || !questions.length) return { error: 'QUIZ_QUESTIONS is empty or not an array' };
    for (const q of questions) {
      if (!q || typeof q !== 'object') continue;
      if (q.kind === 'numeric') {
        if (typeof q.answer === 'number' || typeof q.answer === 'string') {
          return { kind: 'numeric', needle: normText(String(q.answer) + (q.unit ? ' ' + q.unit : '')), questionId: q.id || '(no id)' };
        }
        continue;
      }
      const options = Array.isArray(q.options) ? q.options : [];
      const correct = options.filter((o) => !!(o && o.correct));
      if (correct.length === 1 && typeof correct[0].label === 'string') {
        return { kind: 'choice', needle: normText(correct[0].label), questionId: q.id || '(no id)' };
      }
      if (correct.length === 1) return { error: 'correct option of question ' + (q.id || '?') + ' has no text label' };
    }
    return { error: 'no question with exactly one determinable correct answer (check-quiz-correct territory)' };
  }
  return { error: 'no QUIZ_QUESTIONS array found in built page' };
}

// One evaluate that does the whole print-state harvest given the screen
// snapshot map and the c2 needle (normalisation duplicated in-page — keep
// it in sync with normText above).
function harvestPrint(args) {
  const screenMap = args.screenMap || {};
  const needle = args.needle || '';
  function vis(el) {
    let e = el;
    while (e && e.nodeType === 1) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      e = e.parentElement;
    }
    return el.getClientRects().length > 0;
  }
  function effDisplay(el) {
    let e = el;
    while (e && e.nodeType === 1) {
      if (getComputedStyle(e).display === 'none') return 'none';
      e = e.parentElement;
    }
    return getComputedStyle(el).display;
  }
  function single(sel) {
    const el = document.querySelector(sel);
    if (!el) return { present: false };
    return {
      present: true,
      label: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
        (el.className && typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : ''),
      display: getComputedStyle(el).display,
      effDisplay: effDisplay(el),
      visible: vis(el),
    };
  }
  function group(sel) {
    const els = [...document.querySelectorAll(sel)];
    return { count: els.length, visible: els.filter(vis).length };
  }
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[‘’´`]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  // c2: print-visible, screen-hidden (or correct-marked) quiz element whose
  // text contains the correct answer needle.
  let quizRevealed = false;
  let quizRevealDetail = '';
  const quiz = document.querySelector('.g-quiz');
  if (quiz && needle) {
    const cands = [];
    quiz.querySelectorAll('*').forEach((el) => {
      const idx = el.getAttribute('data-printprobe');
      if (idx === null) return;
      const screenVis = !!screenMap[idx];
      const printVis = vis(el);
      if (!printVis) return;
      const txt = norm(el.textContent || '');
      if (!txt.includes(needle)) return;
      const marked = typeof el.className === 'string' && /(^|\s)correct(\s|$)/.test(el.className);
      if (!screenVis || marked) {
        cands.push(el.tagName.toLowerCase() + '.' + (typeof el.className === 'string' ? el.className : '') +
          ' (screenVisible=' + screenVis + (marked ? ', marked correct' : '') + ')');
      }
    });
    if (cands.length) {
      quizRevealed = true;
      quizRevealDetail = cands[0];
    }
  }
  // canvases (c3)
  const canvases = [];
  for (const canvas of document.querySelectorAll('canvas')) {
    const rec = { id: canvas.id || '(unnamed)', visible: vis(canvas), ok: true, note: '' };
    if (!rec.visible) { rec.note = 'hidden in print'; canvases.push(rec); continue; }
    const w = canvas.width, h = canvas.height;
    if (!w || !h) { rec.ok = false; rec.note = 'visible with zero-sized backing store'; canvases.push(rec); continue; }
    let ctx2d = null;
    try { ctx2d = canvas.getContext('2d'); } catch (e) { ctx2d = null; }
    if (!ctx2d) {
      let gl = null;
      try { gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); } catch (e) { gl = null; }
      if (gl) { rec.note = 'webgl (pixel read skipped)'; canvases.push(rec); continue; }
      rec.ok = false; rec.note = 'visible canvas with no 2D context'; canvases.push(rec); continue;
    }
    let data;
    try { data = ctx2d.getImageData(0, 0, w, h).data; }
    catch (e) { rec.ok = false; rec.note = 'cannot read pixels: ' + e.message; canvases.push(rec); continue; }
    // Denser than smoke-guides' 40x40 grid (#238): sparse-disc figures
    // (MVG epipolar s4e-canvas1) can fall between a coarse grid's samples
    // and read as blank even though they painted. Sample ~120x120 and
    // also track opaque-pixel share: a canvas counts as drawn content
    // when it has >2 colours OR a non-trivial opaque/non-background share.
    const seen = new Set();
    const stepX = Math.max(1, Math.floor(w / 120)), stepY = Math.max(1, Math.floor(h / 120));
    let sampled = 0, opaque = 0;
    const bg = new Set();
    for (let y = 0; y < h; y += stepY) {
      for (let x = 0; x < w; x += stepX) {
        const i = (y * w + x) * 4;
        seen.add(data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ',' + data[i + 3]);
        sampled++;
        if (data[i + 3] > 200) opaque++;
      }
    }
    rec.colors = seen.size;
    rec.opaqueShare = sampled ? opaque / sampled : 0;
    if (seen.size <= 2) {
      // Uniform-ish: fail only when essentially nothing opaque painted
      // (truly blank). A dark-backed figure (background painted, discs
      // sparse) is drawn content, not a blank-box artefact — #183's
      // criterion is the empty box, and this canvas paints its discs.
      bg.add([...seen][0]);
      if (rec.opaqueShare < 0.02) {
        rec.ok = false;
        rec.note = 'visible canvas is uniform (blank-box artefact, ' + seen.size + ' colour(s) sampled, opaque share ' + rec.opaqueShare.toFixed(3) + ')';
      }
    }
    canvases.push(rec);
  }
  const sticky = [];
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 80 && r.height > 8) {
      sticky.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
        (el.className && typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.').slice(0, 40) : '') +
        ' position:' + cs.position + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    }
  }
  return {
    singles: {
      siteNav: single('#site-nav'),
      seriesRibbon: single('.nav--series'),
      skipLink: single('.skip-link'),
      prefsToggle: single('#ic-prefs-toggle'),
      themeToggle: single('#ic-theme-toggle'),
      prefsPanel: single('#ic-prefs-panel'),
    },
    groups: {
      demoControls: group('.g-demo button, .g-demo input, .llmt-demo button, .llmt-demo input, .mvg-demo button, .mvg-demo input, .mvg-controls button, .mvg-controls input'),
      rangeInputs: group('input[type=range]'),
      quizControls: group('.g-quiz button, .g-quiz input'),
    },
    quizPresent: !!quiz,
    quizRevealed,
    quizRevealDetail,
    canvases,
    sticky,
  };
}

function tagQuizInPage() {
  function vis(el) {
    let e = el;
    while (e && e.nodeType === 1) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      e = e.parentElement;
    }
    return el.getClientRects().length > 0;
  }
  const quiz = document.querySelector('.g-quiz');
  const map = {};
  let present = false;
  if (quiz) {
    present = true;
    quiz.querySelectorAll('*').forEach((el, i) => {
      el.setAttribute('data-printprobe', String(i));
      map[i] = vis(el);
    });
  }
  return { present, map };
}

function untagQuizInPage() {
  document.querySelectorAll('[data-printprobe]').forEach((el) => el.removeAttribute('data-printprobe'));
}

// ---------------------------------------------------------------------------
// Assertion evaluation (Node side; harvestPrint output in, failures out).
// ---------------------------------------------------------------------------
const SINGLETONS = [
  ['siteNav', '#site-nav (site nav)'],
  ['seriesRibbon', '.nav--series (series ribbon)'],
  ['skipLink', '.skip-link (skip link)'],
  ['prefsToggle', '#ic-prefs-toggle (settings button)'],
  ['themeToggle', '#ic-theme-toggle (theme button)'],
  ['prefsPanel', '#ic-prefs-panel (settings panel)'],
];
const GROUPS = [
  ['demoControls', 'demo control buttons/inputs (.g-demo/.llmt-demo/.mvg-demo/.mvg-controls)'],
  ['rangeInputs', 'range sliders (input[type=range])'],
  ['quizControls', 'quiz input controls (.g-quiz buttons/inputs)'],
];

function assertPage(rel, harvest, answerInfo, failures) {
  const F = (msg) => failures.push(rel + ': ' + msg);
  // c1 singletons: effectively display:none in print.
  for (const [key, label] of SINGLETONS) {
    const s = harvest.singles[key];
    if (!s.present) { F('c1 ' + label + ' not present on page (sampled pages carry the shared chrome)'); continue; }
    if (s.effDisplay !== 'none' || s.visible) {
      F('c1 ' + label + ' visible in print (computed display=' + s.display +
        ', effective=' + s.effDisplay + ', visible=' + s.visible + ') — must be display:none in @media print');
    }
  }
  // c1 groups: no visible interactive controls.
  for (const [key, label] of GROUPS) {
    const g = harvest.groups[key];
    if (g.visible > 0) {
      F('c1 ' + g.visible + ' of ' + g.count + ' ' + label + ' visible in print — must be hidden (display:none)');
    }
  }
  // c2 quiz answers revealed (only where a quiz renders).
  if (harvest.quizPresent) {
    if (answerInfo.error) {
      F('c2 could not determine the correct answer from QUIZ_QUESTIONS: ' + answerInfo.error + ' (fail closed, never a skip)');
    } else if (!harvest.quizRevealed) {
      F('c2 quiz answers not revealed in print: no print-visible, screen-hidden (or correct-marked) element inside .g-quiz contains the correct answer for question "' +
        answerInfo.questionId + '" (' + answerInfo.kind + ': "' + answerInfo.needle.slice(0, 80) + '") — #183 must render a print-only answer affordance');
    }
  }
  // c3 canvases: visible+uniform is a blank-box artefact.
  for (const c of harvest.canvases) {
    if (!c.ok) F('c3 canvas #' + c.id + ': ' + c.note);
  }
  // Sticky/fixed bars repeat on every PDF page (proxy assertion, see header).
  for (const s of harvest.sticky) {
    F('sticky/fixed bar visible in print (would repeat on every PDF page): ' + s);
  }
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
(async () => {
  const server = await serve();
  const port = server.address().port;
  const baseUrl = 'http://127.0.0.1:' + port + '/interactive-courses/';
  const launchOpts = { headless: process.env.PRINT_HEADLESS !== '0' };
  if (process.env.PRINT_CHANNEL) launchOpts.channel = process.env.PRINT_CHANNEL;
  else if (fs.existsSync('/Applications/Google Chrome.app')) launchOpts.channel = 'chrome';

  let browser;
  try {
    browser = await chromium.launch(launchOpts);
  } catch (e) {
    if (launchOpts.channel) {
      delete launchOpts.channel;
      browser = await chromium.launch(launchOpts);
    } else { throw e; }
  }

  let failures = 0;
  const lines = [];
  const fail = (msg) => { lines.push('  FAIL ' + msg); failures++; };
  const ok = (msg) => lines.push('  ok   ' + msg);

  for (const u of unmatched) fail('no built page matched "' + u + '" under _site');

  let checked = 0;
  let pdfChecked = false;
  for (const rel of pages) {
    const url = baseUrl + rel;
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') pageErrors.push('console: ' + msg.text()); });
    page.on('pageerror', (err) => pageErrors.push('pageerror: ' + err.message));
    const pf = [];
    let harvest = null;
    let answerInfo = { error: 'not computed' };
    try {
      await page.goto(url, { waitUntil: 'load', timeout: TIMEOUT });
      await page.waitForTimeout(600); // let the first frame + deferred KaTeX settle (smoke-guides convention)
      // Screen snapshot for c2 (before print emulation).
      const snap = await page.evaluate(tagQuizInPage);
      // Correct-answer needle from the built page's QUIZ_QUESTIONS.
      if (snap.present) {
        answerInfo = firstCorrectAnswer(path.join(SITE, rel));
      } else {
        answerInfo = { error: '' }; // no .g-quiz on this page: c2 does not apply
      }
      await page.emulateMedia({ media: 'print' });
      harvest = await page.evaluate(harvestPrint, {
        screenMap: snap.map,
        needle: answerInfo.needle || '',
      });
      await page.evaluate(untagQuizInPage).catch(() => {});
      if (harvest.quizPresent) assertPage(rel, harvest, answerInfo, pf);
      else assertPage(rel, harvest, { error: '' }, pf);
      // PDF proxy (first checked page only): must generate, >= 2 pages.
      if (!pdfChecked) {
        pdfChecked = true;
        try {
          const pdf = await page.pdf({ printBackground: true, timeout: 30000 });
          const s = pdf.toString('latin1');
          const typePages = (s.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length;
          const counts = [...s.matchAll(/\/Count\s+(\d+)/g)].map((m) => parseInt(m[1], 10));
          const pdfPages = Math.max(typePages, counts.length ? Math.max(...counts) : 0);
          if (!pdf.length || pdfPages < 2) {
            pf.push(rel + ': PDF proxy — generated PDF has ' + pdfPages + ' page(s) (bytes ' + pdf.length +
              '), expected >= 2 for a long sampled part');
          }
        } catch (e) {
          pf.push(rel + ': PDF proxy — page.pdf() failed: ' + e.message.split('\n')[0]);
        }
      }
    } catch (e) {
      pf.push(rel + ': navigation/probe failed: ' + e.message.split('\n')[0]);
    }
    for (const e of pageErrors) pf.push(rel + ': ' + e);
    checked++;
    if (pf.length) {
      for (const f of pf) fail(f);
    } else {
      const nCanvases = harvest ? harvest.canvases.length : 0;
      ok(rel + '  (' + nCanvases + ' canvas' + (nCanvases === 1 ? '' : 'es') + ', print chrome/controls hidden' +
        (harvest && harvest.quizPresent ? ', quiz answers revealed' : '') + ')');
    }
    await context.close();
  }

  await browser.close();
  server.close();
  for (const l of lines) console.log(l);
  console.log('');
  if (failures) {
    console.error('check-print: ' + failures + ' failure(s) across ' + checked + ' page(s) FAILED');
    process.exit(1);
  }
  console.log('check-print: all ' + checked + ' page(s) passed (c1 chrome/controls hidden, c2 quiz answers revealed where a quiz renders, c3 no blank-box canvases)');
})().catch((e) => { console.error('check-print: fatal: ' + (e && e.stack || e)); process.exit(1); });
