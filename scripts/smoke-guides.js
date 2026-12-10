#!/usr/bin/env node
/* Rendered-page smoke test for the interactive guides.
 *
 * CLAUDE.md's own rule is that a change you cannot see rendered is a change you
 * cannot verify — and the statistics guide alone adds 30+ pages of hand-written
 * canvas JS with no test coverage. This script loads each built page in a real
 * browser and asserts two things the build and the linter cannot:
 *
 *   1. zero console errors and zero uncaught page errors; and
 *   2. every <canvas> has non-uniform pixel data (i.e. the page actually drew
 *      something, rather than throwing before its first frame).
 *
 * A few canvases are deliberately blank until the reader clicks a control
 * (the plane-sweep depth map on beyond, the full disparity map on stereo,
 * the SfM cost chart on sfm). For those pages CLICK_STEPS (below) clicks
 * the control first — located by stable id selector, falling back to a
 * normalized button-text match — and only then asserts. Steps that paint
 * only after repeated clicks (sfm's Step) poll the canvas check itself
 * between clicks, up to the table's click budget. This is not an
 * allowlist: a missing click target, or a canvas still blank after the
 * clicks, is reported as a failure exactly like any other blank canvas,
 * and the usual console/page-error checks still apply throughout.
 *
 * It is a local dev script, committed and documented. It is NOT wired into CI
 * (which is Ruby-only, on a machine with no browser); wiring it in is a
 * reasonable follow-up.
 *
 * Usage:
 *   node scripts/smoke-guides.js                 # every collected page (below)
 *   node scripts/smoke-guides.js math/statistics  # only pages under this prefix
 *   node scripts/smoke-guides.js math/statistics/inference-loop
 *
 * Page set: every `index.html` under `_site/ai/`, `_site/vision/` and
 * `_site/math/`, plus the root `_site/index.html` — the standalone guide
 * pages and the section/series hub pages Jekyll writes as `index.html`
 * (hubs carry no canvases and pass on the error checks alone). Other
 * `_site` files (redirect stubs, assets, `404.html`) are not collected.
 * A positional prefix narrows the set to collected paths starting with it.
 *
 * Exit status is strict — there is no skip path:
 *   0  at least one page matched and every checked page passed;
 *   1  no page matched, Playwright could not be resolved, `_site` is
 *      missing, or any checked page failed (see also CLICK_STEPS above).
 *
 * Environment:
 *   PLAYWRIGHT_BROWSERS_PATH  browser install root (default: the Playwright cache)
 *   SMOKE_CHANNEL             force a launch channel, e.g. "chrome" or "chromium"
 *   SMOKE_HEADLESS=0          run headed (defaults to headless)
 *   SMOKE_TIMEOUT_MS          per-page timeout (default 20000)
 *
 * Requires the `playwright` (or `playwright-core`) npm package, which is not a
 * repo dependency — this is a Jekyll site with no npm build. If it cannot be
 * found (locally or in the npx cache) the script prints instructions and
 * exits 1: a missing browser is a failure, never a silent green. The
 * script serves `_site` on an ephemeral port (`listen(0)`), so scoped
 * runs can execute in parallel without colliding. */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, '_site');
const PREFIX = (process.argv[2] || '').replace(/^\/+|\/+$/g, '');
const TIMEOUT = parseInt(process.env.SMOKE_TIMEOUT_MS || '20000', 10);

// ---------------------------------------------------------------------------
// Resolve Playwright, including from the npx cache, without installing anything.
// ---------------------------------------------------------------------------
function resolvePlaywright() {
  const candidates = ['playwright', 'playwright-core'];
  for (const name of candidates) {
    try { return { name, mod: require(name) }; } catch (e) { /* keep looking */ }
  }
  // npx keeps installs under ~/.npm/_npx/<hash>/node_modules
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
  console.error('smoke-guides: playwright not found — cannot run smoke test (exiting 1, not skipping).');
  console.error('  Install it with:  npm i -g playwright   (or run via npx playwright)');
  console.error('  This script is a local dev aid; CI does not run it.');
  process.exit(1);
}
const { chromium } = pw.mod;

// ---------------------------------------------------------------------------
// Discover built pages.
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
  console.error('smoke-guides: _site does not exist — run `bundle exec jekyll build` first.');
  process.exit(1);
}
const pages = findPages(SITE)
  .map((f) => path.relative(SITE, f).split(path.sep).join('/'))
  .filter((rel) => rel.startsWith('math/') || rel.startsWith('ai/') || rel.startsWith('vision/') || rel === 'index.html')
  .filter((rel) => !PREFIX || rel.startsWith(PREFIX));
// Only the standalone guide documents carry canvases; skip the markdown hub pages.
if (!pages.length) {
  console.error('smoke-guides: no built pages matched "' + (PREFIX || '*') +
    '" under _site (collected set: index.html under ai/, vision/, math/ plus root index.html).' +
    (PREFIX ? ' Check the prefix for a typo.' : ' Build the site first.'));
  process.exit(1);
}

// ---------------------------------------------------------------------------
// A tiny static server for _site, stripping the /interactive-courses baseurl.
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
// Assertions run inside the page.
// ---------------------------------------------------------------------------
function canvasReport() {
  const out = [];
  for (const canvas of document.querySelectorAll('canvas')) {
    const rec = { id: canvas.id || '(unnamed)', ok: true, reason: '' };
    const w = canvas.width, h = canvas.height;
    if (!w || !h) { rec.ok = false; rec.reason = 'zero-sized backing store'; out.push(rec); continue; }
    // Plotly's 3D scenes (guide-plot3d.js) draw into a WebGL canvas, which has no
    // 2D context, so pixels cannot be sampled the way they are below. Those pages
    // are already covered by the console/page-error check; skip the blank test.
    let ctx2d = null;
    try { ctx2d = canvas.getContext('2d'); } catch (e) { ctx2d = null; }
    if (!ctx2d) {
      let gl = null;
      try { gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); } catch (e) { gl = null; }
      if (gl) { rec.reason = 'webgl (pixel read skipped)'; out.push(rec); continue; }
      rec.ok = false; rec.reason = 'no 2D context'; out.push(rec); continue;
    }
    let data;
    try { data = ctx2d.getImageData(0, 0, w, h).data; }
    catch (e) { rec.ok = false; rec.reason = 'cannot read pixels: ' + e.message; out.push(rec); continue; }
    // Sample a grid of pixels; count distinct colours. A blank canvas is uniform.
    const seen = new Set();
    const stepX = Math.max(1, Math.floor(w / 40)), stepY = Math.max(1, Math.floor(h / 40));
    for (let y = 0; y < h; y += stepY) {
      for (let x = 0; x < w; x += stepX) {
        const i = (y * w + x) * 4;
        seen.add(data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ',' + data[i + 3]);
      }
    }
    rec.colors = seen.size;
    if (seen.size < 2) { rec.ok = false; rec.reason = 'uniform (blank) canvas'; }
    out.push(rec);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Click-to-draw steps: pages whose canvas only paints after a control is
// clicked. Keyed by page-path suffix (rel is the _site-relative path).
//   selector    preferred stable locator (id/class) in the page markup
//   text        fallback locator: button accessible name (browser-normalized)
//   canvas      canvas id that must become non-uniform afterwards
//   maxClicks   click budget; with untilPaint, click until the canvas paints
// ---------------------------------------------------------------------------
const CLICK_STEPS = [
  { suffix: 'vision/multi-view-geometry/beyond/index.html',
    selector: '#s3-dm', text: 'Compute full depth map (argmax-Z per pixel)',
    canvas: 's3-depthmap', maxClicks: 1 },
  { suffix: 'vision/multi-view-geometry/stereo/index.html',
    selector: '#s4-compute', text: 'Compute disparity map',
    canvas: 's4-disp', maxClicks: 1 },
  { suffix: 'vision/multi-view-geometry/sfm/index.html',
    selector: '#s2-step', text: 'Step ▸',
    canvas: 's2-costchart', maxClicks: 5, untilPaint: true },
];

function canvasPaintedInPage(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !canvas.width || !canvas.height) return false;
  let ctx2d = null;
  try { ctx2d = canvas.getContext('2d'); } catch (e) { ctx2d = null; }
  if (!ctx2d) return false;
  let data;
  try { data = ctx2d.getImageData(0, 0, canvas.width, canvas.height).data; }
  catch (e) { return false; }
  const w = canvas.width, h = canvas.height;
  const stepX = Math.max(1, Math.floor(w / 40)), stepY = Math.max(1, Math.floor(h / 40));
  const seen = new Set();
  for (let y = 0; y < h; y += stepY) {
    for (let x = 0; x < w; x += stepX) {
      const i = (y * w + x) * 4;
      seen.add(data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ',' + data[i + 3]);
      if (seen.size >= 2) return true;
    }
  }
  return seen.size >= 2;
}

async function runClickSteps(page, rel, errors) {
  for (const step of CLICK_STEPS) {
    if (!rel.endsWith(step.suffix)) continue;
    const label = step.selector || ('button text "' + step.text + '"');
    let painted = typeof step.canvas === 'string'
      ? await page.evaluate(canvasPaintedInPage, step.canvas).catch(() => false)
      : false;
    if (painted) continue; // already painted without a click; nothing to do
    const budget = step.maxClicks || 1;
    for (let click = 1; click <= budget; click++) {
      let clicked = false;
      // Prefer the stable id/class selector; fall back to normalized text.
      if (step.selector) {
        const loc = page.locator(step.selector);
        if (await loc.count().catch(() => 0)) {
          try { await loc.first().click({ timeout: 5000 }); clicked = true; }
          catch (e) { errors.push('click step ' + label + ' (click ' + click + '): ' + e.message.split('\n')[0]); }
        }
      }
      if (!clicked && step.text) {
        try { await page.getByRole('button', { name: step.text, exact: false }).first().click({ timeout: 5000 }); clicked = true; }
        catch (e) { /* fall through to the missing-target failure below */ }
      }
      if (!clicked) {
        errors.push('click step target not found: ' + label + ' (page ' + rel + ')');
        break;
      }
      // Poll the canvas check itself: click handler may be synchronous
      // (beyond/stereo) or need a further Step (sfm: history must reach 2
      // before drawCostChart paints). Budget bounds the wait either way.
      const deadline = Date.now() + 10000;
      painted = false;
      while (Date.now() < deadline) {
        painted = await page.evaluate(canvasPaintedInPage, step.canvas).catch(() => false);
        if (painted) break;
        await page.waitForTimeout(100);
      }
      if (painted) break;
      if (!step.untilPaint) break;
    }
    if (!painted) {
      errors.push('canvas #' + step.canvas + ': uniform (blank) canvas after clicking ' + label +
        (step.untilPaint ? ' (' + budget + ' attempts)' : '') + ' on ' + rel);
    }
  }
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
(async () => {
  const server = await serve();
  const port = server.address().port;
  const baseUrl = 'http://127.0.0.1:' + port + '/interactive-courses/';
  const launchOpts = { headless: process.env.SMOKE_HEADLESS !== '0' };
  if (process.env.SMOKE_CHANNEL) launchOpts.channel = process.env.SMOKE_CHANNEL;
  else if (fs.existsSync('/Applications/Google Chrome.app')) launchOpts.channel = 'chrome';

  let browser;
  try {
    browser = await chromium.launch(launchOpts);
  } catch (e) {
    // Retry once without the channel, in case a bundled browser is installed.
    if (launchOpts.channel) {
      delete launchOpts.channel;
      browser = await chromium.launch(launchOpts);
    } else { throw e; }
  }

  let failures = 0, checked = 0;
  for (const rel of pages) {
    const url = baseUrl + rel;
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
    page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
    let canvases = [];
    try {
      await page.goto(url, { waitUntil: 'load', timeout: TIMEOUT });
      await page.waitForTimeout(600); // let the first frame + deferred KaTeX settle
      // Click-to-draw canvases (beyond/stereo/sfm): click before asserting.
      // A missing target or still-blank canvas lands in `errors` — a failure,
      // never a skip. Runs before canvasReport so the report sees post-click paint.
      await runClickSteps(page, rel, errors);
      canvases = await page.evaluate(canvasReport);
    } catch (e) {
      errors.push('navigation: ' + e.message);
    }
    // Surface canvas problems as errors, but only after the page itself loaded.
    // (A click-step failure already names its canvas; don't double-report it.)
    for (const c of canvases) {
      if (!c.ok && !errors.some((e) => e.includes('canvas #' + c.id + ':'))) {
        errors.push('canvas #' + c.id + ': ' + c.reason);
      }
    }
    checked++;
    const hasCanvas = canvases.length > 0;
    if (errors.length) {
      failures++;
      console.error('  FAIL ' + rel + (hasCanvas ? '' : ' (no canvas found)'));
      for (const e of errors) console.error('        ' + e);
    } else {
      console.log('  ok   ' + rel + '  (' + canvases.length + ' canvas' + (canvases.length === 1 ? '' : 'es') + ')');
    }
    await context.close();
  }

  await browser.close();
  server.close();
  console.log('');
  if (failures) { console.error('smoke-guides: ' + failures + ' of ' + checked + ' page(s) FAILED'); process.exit(1); }
  console.log('smoke-guides: all ' + checked + ' page(s) passed');
})().catch((e) => { console.error('smoke-guides: fatal: ' + (e && e.stack || e)); process.exit(1); });

// keep execSync referenced for future use without lint noise
void execSync;