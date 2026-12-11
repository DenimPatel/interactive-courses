#!/usr/bin/env node
/* Mobile horizontal-overflow sweep for the interactive guides (#48).
 *
 * Loads every built page in a real browser at a 390x844 viewport (a narrow
 * phone) and reports the pages whose DOCUMENT scroll width exceeds 390px —
 * i.e. pages that scroll sideways on a phone.
 *
 * Criterion: `max(document.documentElement.scrollWidth,
 * document.body.scrollWidth) > 390`. Measuring the document (not individual
 * elements as blockers) inherently EXCLUDES contained internal scrollers:
 * a container with `overflow-x: auto` (table wraps, math scroll regions)
 * scrolls inside itself and does not widen the document, so it never trips
 * this check. Only content that escapes to the document level counts.
 *
 * For each overflowing page the first element whose bounding right edge
 * exceeds 391px is named (tag, id/classes, right edge, width) so the
 * follow-up fix can start at the offender instead of bisecting by hand.
 *
 * This issue is SCRIPT + REPORT ONLY (#48 critic revision): no page fixes
 * live here. Pages the sweep finds are fixed in separate follow-up issues
 * (<=8 files each, never silently dropped).
 *
 * Wired into scripts/check-all.sh as a core step (#96), after the Jekyll
 * build, once the overflow pages from this sweep's report were fixed
 * (#84, #90, #91, #92). It runs whenever `check-all.sh` runs — locally and
 * in CI — and the gate is strict: any page overflowing fails the whole
 * run. (The browser smoke test stays opt-in behind `--smoke`; this sweep
 * is a layout-width check, not a render smoke test.) Run it standalone,
 * after a build, with:
 *
 *   bundle exec jekyll build --safe --trace
 *   NODE_PATH=... timeout 1200 node scripts/check-mobile-overflow.js
 *   node scripts/check-mobile-overflow.js math/statistics   # scoped prefix
 *
 * Page set: identical to scripts/smoke-guides.js — every `index.html`
 * under `_site/ai/`, `_site/vision/` and `_site/math/`, plus the root
 * `_site/index.html`. A positional prefix narrows the set to collected
 * paths starting with it. The harness mirrors smoke-guides.js: it serves
 * `_site` on an ephemeral port (`listen(0)`, so scoped runs can execute in
 * parallel without colliding), strips the `/interactive-courses` baseurl,
 * and resolves Playwright (or playwright-core, incl. NODE_PATH, the
 * `npm root -g` global install, and the npx cache) without installing
 * anything — this repo has no npm dependency.
 *
 * Exit status is strict — there is no allowlist and no skip path:
 *   1  `_site` missing, Playwright unresolvable, no page matched, or the
 *      overflow report list is non-empty;
 *   0  every collected page measured at scrollWidth <= 390.
 * A page that cannot be measured (navigation failure) is retried once on a
 * fresh page/context; only if the retry also fails is it listed in the
 * report as unmeasurable rather than silently passed — fail closed — so
 * exit 1 iff the report list is non-empty. Retries never mask a real
 * overflow: a successfully measured page over 390px is reported as-is.
 *
 * Environment:
 *   PLAYWRIGHT_BROWSERS_PATH  browser install root (default: the Playwright cache)
 *   OVERFLOW_CHANNEL          force a launch channel, e.g. "chrome" or "chromium"
 *   OVERFLOW_HEADLESS=0       run headed (defaults to headless)
 *   OVERFLOW_TIMEOUT_MS       per-page navigation timeout (default 30000;
 *                             failed navigations retry once — see above) */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, '_site');
const PREFIX = (process.argv[2] || '').replace(/^\/+|\/+$/g, '');
const TIMEOUT = parseInt(process.env.OVERFLOW_TIMEOUT_MS || '30000', 10);
const NAV_RETRIES = 1; // extra attempts per page on navigation/measure failure
const VIEWPORT = { width: 390, height: 844 };

// ---------------------------------------------------------------------------
// Resolve Playwright, including from NODE_PATH, the `npm root -g` global
// install (where ci.yml puts it: `npm install -g playwright`), and the npx
// cache, without installing anything. Mirrors the scripts/smoke-guides.js
// candidate list and npx scan — smoke-guides.js has the same NODE_PATH /
// global gaps, noted but not fixed here (it is opt-in local-only) — a
// missing browser is a failure (exit 1), never a silent green.
// ---------------------------------------------------------------------------
function resolvePlaywright() {
  const candidates = ['playwright', 'playwright-core'];
  for (const name of candidates) {
    try { return { name, mod: require(name) }; } catch (e) { /* keep looking */ }
  }
  // NODE_PATH entries (explicit: Node honours them at process start, but
  // keep the lookup order self-evident and immune to --no-global-folders).
  for (const root of (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)) {
    for (const name of candidates) {
      const p = path.join(root, name);
      if (fs.existsSync(p)) {
        try { return { name, mod: require(p) }; } catch (e) { /* keep looking */ }
      }
    }
  }
  // Global install root (`npm install -g playwright`, as in ci.yml). The
  // exec is best-effort: any failure (no npm, slow, odd output) just falls
  // through to the npx scan below rather than aborting the resolve.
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
  console.error('check-mobile-overflow: playwright not found — cannot run the sweep (exiting 1, not skipping).');
  console.error('  Install it with:  npm i -g playwright   (or run via npx playwright, or set NODE_PATH to the global root)');
  console.error('  It is a core check-all.sh step; it fails closed rather than skipping.');
  process.exit(1);
}
const { chromium } = pw.mod;

// ---------------------------------------------------------------------------
// Discover built pages. Same collection as scripts/smoke-guides.js.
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
  console.error('check-mobile-overflow: _site does not exist — run `bundle exec jekyll build --safe --trace` first.');
  process.exit(1);
}
const pages = findPages(SITE)
  .map((f) => path.relative(SITE, f).split(path.sep).join('/'))
  .filter((rel) => rel.startsWith('math/') || rel.startsWith('ai/') || rel.startsWith('vision/') || rel === 'index.html')
  .filter((rel) => !PREFIX || rel.startsWith(PREFIX));
if (!pages.length) {
  console.error('check-mobile-overflow: no built pages matched "' + (PREFIX || '*') +
    '" under _site (collected set: index.html under ai/, vision/, math/ plus root index.html).' +
    (PREFIX ? ' Check the prefix for a typo.' : ' Build the site first.'));
  process.exit(1);
}

// ---------------------------------------------------------------------------
// A tiny static server for _site, stripping the /interactive-courses baseurl.
// Mirrors scripts/smoke-guides.js (ephemeral port, listen(0)).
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
// Measurement run inside the page at a 390px viewport.
// ---------------------------------------------------------------------------
function measureOverflow() {
  const de = document.documentElement;
  const bodyW = document.body ? document.body.scrollWidth : 0;
  const docWidth = Math.max(de.scrollWidth, bodyW);
  let offender = null;
  if (docWidth > 390) {
    // First element (document order) escaping the right edge: the cheapest
    // pointer at the cause. r.right > 391 allows 1px of sub-pixel slack.
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.right > 391) {
        let desc = el.tagName.toLowerCase();
        if (el.id) desc += '#' + el.id;
        else if (el.className && typeof el.className === 'string') {
          const cls = el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.');
          if (cls) desc += '.' + cls;
        }
        offender = { desc, right: Math.round(r.right), width: Math.round(r.width) };
        break;
      }
    }
  }
  return { docWidth, deWidth: de.scrollWidth, bodyWidth: bodyW, offender };
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
(async () => {
  const server = await serve();
  const port = server.address().port;
  const baseUrl = 'http://127.0.0.1:' + port + '/interactive-courses/';
  const launchOpts = { headless: process.env.OVERFLOW_HEADLESS !== '0' };
  if (process.env.OVERFLOW_CHANNEL) launchOpts.channel = process.env.OVERFLOW_CHANNEL;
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

  console.log('check-mobile-overflow: sweeping ' + pages.length + ' page(s) at ' +
    VIEWPORT.width + 'x' + VIEWPORT.height + ' (prefix: "' + (PREFIX || '*') + '")');
  console.log('  criterion: max(documentElement.scrollWidth, body.scrollWidth) > ' + VIEWPORT.width +
    '; contained internal scrollers (overflow-x:auto) do not widen the document and cannot trip this');

  const overflow = [];     // { rel, docWidth, deWidth, bodyWidth, offender }
  const unmeasurable = []; // { rel, error }
  let checked = 0;
  for (const rel of pages) {
    const url = baseUrl + rel;
    let m = null;
    let navError = null;
    // Retry once on a fresh page/context: a transient navigation timeout or
    // measure failure under load must not red the gate, but a page that
    // fails both attempts stays unmeasurable (fail closed). A successful
    // measurement is never retried — a real overflow is reported as-is.
    for (let attempt = 0; attempt <= NAV_RETRIES && !m; attempt++) {
      const context = await browser.newContext({ viewport: VIEWPORT });
      const page = await context.newPage();
      try {
        await page.goto(url, { waitUntil: 'load', timeout: TIMEOUT });
        await page.waitForTimeout(500); // let the first frame + deferred layout settle
        m = await page.evaluate(measureOverflow);
        navError = null;
      } catch (e) {
        navError = e.message.split('\n')[0];
      } finally {
        await context.close();
      }
      if (navError && attempt < NAV_RETRIES) {
        console.error('  RETRY ' + rel + '  (attempt ' + (attempt + 1) + ' failed: ' + navError + ')');
      }
    }
    checked++;
    if (navError) {
      // Fail closed: an unmeasured page is reported, not passed.
      unmeasurable.push({ rel, error: navError });
      console.error('  UNMEASURABLE ' + rel + '  (' + navError + ')');
    } else if (m.docWidth > VIEWPORT.width) {
      const entry = { rel, docWidth: m.docWidth, deWidth: m.deWidth, bodyWidth: m.bodyWidth, offender: m.offender };
      overflow.push(entry);
      console.error('  OVERFLOW ' + rel + '  scrollWidth=' + m.docWidth +
        ' (documentElement=' + m.deWidth + ', body=' + m.bodyWidth + ')' +
        (m.offender ? '  first offender: ' + m.offender.desc + ' right=' + m.offender.right + ' width=' + m.offender.width : '  (no element with right edge > 391 found)'));
    } else {
      console.log('  ok   ' + rel + '  (scrollWidth=' + m.docWidth + ')');
    }
  }

  await browser.close();
  server.close();

  const report = overflow.length + unmeasurable.length;
  console.log('');
  console.log('check-mobile-overflow: checked ' + checked + ' page(s); ' +
    overflow.length + ' overflowing, ' + unmeasurable.length + ' unmeasurable.');
  if (overflow.length) {
    console.log('Overflow pages (' + overflow.length + '):');
    for (const e of overflow) {
      console.log('  ' + e.rel + '  scrollWidth=' + e.docWidth +
        (e.offender ? '  offender: ' + e.offender.desc + ' (right=' + e.offender.right + ', width=' + e.offender.width + ')' : ''));
    }
  } else {
    console.log('Overflow pages: none');
  }
  if (unmeasurable.length) {
    console.log('Unmeasurable pages (' + unmeasurable.length + '):');
    for (const e of unmeasurable) console.log('  ' + e.rel + '  (' + e.error + ')');
  }
  if (report) {
    console.error('check-mobile-overflow: ' + overflow.length + ' overflowing, ' + unmeasurable.length +
      ' unmeasurable of ' + checked + ' page(s) FAILED');
    process.exit(1);
  }
  console.log('check-mobile-overflow: all ' + checked + ' page(s) fit ' + VIEWPORT.width + 'px — no document-level horizontal overflow');
})().catch((e) => { console.error('check-mobile-overflow: fatal: ' + (e && e.stack || e)); process.exit(1); });
