#!/usr/bin/env node
/*
 * Per-page transfer-size budget: html + unique locally-referenced CSS/JS.
 *
 * WHY THIS EXISTS. recon (#4 Repo/CI §3, baselined in #5 at eb3a9aa) put the
 * median page at 396 KiB with no check tracking regression of that number:
 * every guide page inlines its own <style> and demo script on top of the
 * shared theme/styles/chrome sheets, so a fat shared asset or a bloated page
 * grows the median silently. This script is that tracker (#49).
 *
 * METHOD (mirrors the recon measurement). Walk the built site (_site) and,
 * for every content page, sum: the page's own html bytes + the bytes of each
 * unique locally-referenced stylesheet/script asset it loads.
 *
 *   - Content pages only: redirect stubs are excluded. A stub is detected by
 *     its `<meta http-equiv="refresh" content="0;url=...">` (jekyll-redirect-
 *     from output), per the task spec, not by filename.
 *   - Local references only: `<link rel=stylesheet href=...>` and
 *     `<script src=...>` values that are local — starting with the site
 *     baseurl `/interactive-courses/` (stripped to resolve into _site), an
 *     absolute `/...` path, or a path relative to the referencing page.
 *     Each distinct asset is counted once per page (dedupe per page).
 *   - Query strings and fragments on a reference do not name a different file.
 *
 * DELIBERATELY EXCLUDED. CDN payloads (https://cdn.jsdelivr.net KaTeX/Plotly,
 * ~4.6 MB on Plotly pages — tracked separately as a fragility decision, not
 * this budget) and runtime `fetch()` JSON under assets/data/ (loaded on
 * demand by a few pages, not part of the per-page html+CSS/JS transfer the
 * recon measured). Fonts, images and the favicon are likewise not `<link
 * rel=stylesheet>`/`<script src>` references and are not counted.
 *
 * STATISTICS. median / p90 / max / min over the per-page totals, printed in
 * KiB to 1dp (bytes / 1024) plus the page count. p90 is the nearest-rank
 * value (the ceil(0.9*n)-th smallest total). Thresholds below compare exact
 * bytes, so the 1dp display rounding never flips a result.
 *
 * THRESHOLDS / PROVENANCE. Issue #49's baseline (from #5, recon at eb3a9aa:
 * median 396 KiB, max 462 KiB) was re-measured on this tree at 0661efb
 * (2026-12-10, fresh `bundle exec jekyll build --safe --trace`): the tree
 * has grown slightly since the baseline (SEO tags, headings), so the
 * literal #49 values would fail immediately — the thresholds were therefore
 * the fresh measured median/max at that time, in exact bytes:
 *
 *   median 406,412 B (396.9 KiB over 303 content pages, 36 stubs excluded)
 *   max    474,306 B (463.2 KiB; math/probability-in-action/probabilistic-ml)
 *
 * Re-baseline (#93, 2026-12-10 at bd4d8b3, fresh build): median 408,522 B,
 * p90 453,484 B, max 475,740 B (464.6 KiB;
 * math/probability-in-action/probabilistic-ml; over the old max also
 * mcmc 474,803 B and multivariate-gaussian 474,568 B; min 216,237 B
 * 404.html; 303 content pages, 36 stubs excluded). Baseline built-site
 * diff fc35b79 (merge #88, median/max identical to 0661efb) -> bd4d8b3:
 * +2,110 B median, +1,434 B max, 270/303 pages grew, none shrank; every
 * delta attributed to shipped features, none unexplained (>5 KiB pages
 * are #68 FALLBACK snapshots, see issue #93 report):
 *
 *   - #68/#69 inline FALLBACK snapshots (exact built deltas):
 *     posttraining-scale +6,035 B, long-context +5,218 B, data +3,964 B,
 *     structured-output +3,976 B, tools-agents +3,067 B.
 *   - #73 cheat-sheet recaps (built html): rank-subspaces +3,036 B html
 *     (+242 B #50 guard, +324 B SRI, +189 B #41 seeds/other => +3,791 B
 *     total), svd +3,394 B total, pseudoinverse +3,075 B, ml-ai +2,877 B,
 *     eigenvectors +2,681 B, least-squares +2,621 B.
 *   - #50 defer guards (15 pages, ~+240-280 B source each; e.g.
 *     probabilistic-ml +241 B, mcmc +241 B, multivariate-gaussian +279 B,
 *     jacobian-hessian +240 B) + #70 SRI attrs via guide-head (4 tags,
 *     +438 B built html on Plotly+KaTeX pages) / llm-head (3 tags,
 *     +324 B): max pages +241 B guard +438 B SRI +755 B guide-plot3d
 *     (#99 shared asset) = +1,434 B; statistics/multivariate-gaussian
 *     +279 B guard +438 B SRI = +717 B (no guide-plot3d).
 *   - #47 Lie cross-links/recaps (adjoint +3,399 B, se3 +3,463 B,
 *     jacobians +3,261 B, uncertainty +3,379 B incl. +1,806 B lie-viz
 *     #99 shared asset + ~+318 B SRI); all 13 Lie pages +1,806 B shared.
 *   - #41 MVG seeding (+714..877 B source on calibration/pnp/ransac/
 *     sfm-pipelines, exact built), #84 390px (+33 B x10, +8 B x2,
 *     triangulation +181 B), #32 demo labels + shared genmedia/diffusion
 *     assets (+701/+641 B residuals), #99 guide-plot3d +755 B on 12
 *     pages, #95/#116/#117 a11y (+145 B llm-guide.css residual on LLM
 *     pages; lie cheat-sheet +2,150 B = +1,806 shared + labels).
 *   - #33 (8 files, +670 B source net) / #37 (5 files, +971 B source
 *     net): small in-place text edits, included in per-page built
 *     deltas above; no page grew beyond its attributed feature bytes.
 *
 * The thresholds below are therefore the fresh measured median/max at
 * bd4d8b3, in exact bytes, rounded to whole bytes:
 *
 *   median 408,522 B (398.9 KiB over 303 content pages, 36 stubs excluded)
 *   max    475,823 B (464.7 KiB; math/probability-in-action/probabilistic-ml)
 *
 * Max re-baseline (#97, 2026-12-11 at e1ce497 + trim, fresh build): the
 * +183 B from #91's containment on probabilistic-ml (126 B comment +
 * 57 B `.g-math.g-katex,.g-table-wrap{position:relative}` rule) was first
 * trimmed (comment shortened to one line, -100 B: 475,923 -> 475,823 B);
 * the residual +83 B over the #93 max (475,740 B) is absorbed into the
 * max threshold above per the #97 trim-first decision. Median unchanged
 * (408,522 B exact).
 *
 * Re-baseline (#153, 2026-12-11 at 5cfbf20 + pia ranges B, fresh build):
 * 12 `for=` attributes on probabilistic-ml (+164 B) pushed the max page
 * 477,837 -> 478,001 B (containment comment already minimal from #97 —
 * nothing left to trim). Absorbed exact; median unchanged 408,797 B.
 * Remaining range batches (#154-164) re-measure at integration.
 *
 * Re-baseline (#128, 2026-12-11 at c2b24b5 + range-label batch A, fresh
 * build): 70 `for=` attributes on 8 llm-serving pages (+1,130 B total)
 * moved the median page (cluster +218 B overtakes modalities): median
 * 408,696 -> 408,797 B (+101 B). Max unchanged 477,837 B. Absorbed as
 * the mechanical cost of the a11y label rollout (#128-#164 batches);
 * later batches re-measure at integration (trim-first per #97/#121 —
 * for= attributes cannot be trimmed without losing the association).
 *
 * Re-baseline (#121, 2026-12-11 at a2161b0 + guide-plot3d keyboard trim,
 * fresh build): guide-plot3d.js grew 10,037 -> 12,051 B (+2,014 B net
 * after maximal trim from +4,853 B; logic unchanged) for Tab-focusable
 * Plotly divs + relayout keyboard orbit. Every GuidePlot3D page carries
 * the full asset, so median 408,522 -> 408,696 B (+174 B) and max
 * (probabilistic-ml) 475,823 -> 477,837 B (+2,014 B, exactly the asset
 * delta; mcmc 476,900 B also over old max). No other page grew. Both
 * thresholds absorbed to the fresh exact values per trim-first decision
 * (trim recovered 2,839 B of comments; residual is feature code).
 *
 * GUARD: raising these thresholds without a fresh measured, per-page
 * attributed diff (built-site delta vs the prior baseline, with every
 * >5 KiB page explained) weakens the guard — do not raise blindly.
 * Tighten them only by a later measured improvement, and re-measure
 * before raising them. Exit 1 if the median exceeds
 * THRESHOLD_MEDIAN_BYTES or any single page exceeds
 * THRESHOLD_MAX_BYTES; exit 0 otherwise. Fails closed (exit 1) when
 * _site is missing — build first.
 *
 * HEADROOM WARN (#232). Every run prints headroom for median and max
 * (threshold - measured, bytes and % of threshold). Below 5% headroom
 * a WARN line is printed but exit stays 0 (report-only) unless a hard
 * threshold is also exceeded; `--strict-headroom` promotes <5% to FAIL.
 * At e44fe3a headroom is 3423 B on both (median 405374 B / 408797 B,
 * max 474578 B / 478001 B, ~0.8%/0.7%) so the warn fires by default.
 * Any new JS/CSS feature must state its byte size against this
 * headroom first; if the combined delta would breach median/max,
 * #233 lands before the breaching feature - never raise thresholds.
 *
 * PER-FEATURE SIZE MANIFEST (#232). `--manifest` prints one parseable
 * line per locally-referenced CSS/JS asset any content page loads,
 * `path bytes B  # referenced by N pages`, sorted by size desc - the
 * per-feature manifest (stats move to stderr in this mode so stdout
 * is the manifest; generate a baseline with `--manifest > file`).
 * `--manifest <file>` compares built assets against such a file
 * (`#` comments/blank lines ignored) and FAILS (exit 1) on an
 * unmanifested asset (new file/rename: cite its feature bytes in the
 * manifest first) or a size mismatch; a manifested asset no longer
 * referenced warns only. Baseline allowances at e44fe3a (built B;
 * add a row with the landed feature's measured size per landing):
 *   assets/css/theme.css 56160 · assets/css/styles.css 46769
 *   assets/css/guide.css 42075 · assets/css/chrome.css 36008
 *   assets/css/llm-guide.css 27157 · assets/css/lie-guide.css 11774
 *   assets/js/stats-viz.js 72264 · assets/js/llm-app-sim.js 54439
 *   assets/js/prob-viz.js 53321 · assets/js/guide-core.js 49400
 *   assets/js/lie-viz.js 44517 · assets/js/genmedia-viz.js 44167
 *   assets/js/calc-viz.js 32218 · assets/js/linalg-viz.js 31191
 *   assets/js/preferences.js 28725 · assets/js/diffusion-viz.js 28400
 *   assets/js/serving-sim.js 20214 · assets/js/theme-tokens.js 14312
 *   assets/js/guide-plot3d.js 12051 · assets/js/llm-guide.js 11192
 *   assets/js/multimodal-viz.js 10796 · assets/js/guide-quiz.js 8599
 *   assets/js/guide-math.js 6736 · assets/js/reveal.js 2324
 *   Portfolio #177/#178/#179/#183/#230/#262: report bytes here first.
 *
 * Usage: node scripts/check-transfer-size.js [dir] [--strict-headroom]
 *        [--manifest [<file>]]   (dir default: _site; --manifest with
 *        no file prints the manifest to stdout, with a file compares)
 */
"use strict";

const fs = require("fs");
const path = require("path");

// Fresh measurement at bd4d8b3, 2026-12-10 (#93; see header). Max updated
// at e1ce497 + trim, 2026-12-11 (#97; see header). Median+max updated
// at a2161b0 + trim, 2026-12-11 (#121; see header). Median updated
// at c2b24b5 + range labels, 2026-12-11 (#128; see header). Max updated
// at 5cfbf20 + pia ranges B, 2026-12-11 (#153; see header). Exact bytes.
// Raising these requires a fresh measured, per-page attributed diff —
// do not raise blindly (see header GUARD).
const THRESHOLD_MEDIAN_BYTES = 408797; // 399.2 KiB
const THRESHOLD_MAX_BYTES = 478001; //    466.8 KiB

const BASEURL = "/interactive-courses/";
const argv = process.argv.slice(2);
const STRICT_HEADROOM = argv.includes("--strict-headroom");
const manifestIdx = argv.indexOf("--manifest");
const manifestFile = (() => {
  if (manifestIdx < 0) return null;
  const next = argv[manifestIdx + 1];
  if (!next || next.startsWith("--")) return null;
  // Positional dir is the token that exists as a directory or is `_site`;
  // anything else after --manifest is the manifest file.
  if (next === "_site" || next === ".") return null;
  try { if (fs.statSync(path.resolve(next)).isDirectory()) return null; } catch (e) {}
  return next;
})();
const dirArg = argv.find((a) => !a.startsWith("--") && a !== manifestFile);
const root = path.resolve(dirArg || "_site");
const manifestOnly = manifestIdx >= 0 && !manifestFile;

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith(".html")) out.push(p);
  }
  return out;
}

if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error("FAIL: " + root + " does not exist — build the site first (bundle exec jekyll build --safe --trace)");
  process.exit(1);
}

// Resolve a local reference to a path inside _site, or return null when it
// names no local file (external CDN URL, protocol-relative URL, empty).
function resolveLocal(pageFile, ref) {
  const clean = ref.split(/[?#]/)[0].trim();
  if (!clean) return null;
  if (/^(https?:)?\/\//i.test(clean)) return null; // CDN / external
  if (/^[a-z][a-z0-9+.-]*:/i.test(clean) && !clean.startsWith("/")) return null; // data:, mailto:, etc.
  let rel;
  if (clean.startsWith(BASEURL)) rel = clean.slice(BASEURL.length);
  else if (clean.startsWith("/")) rel = clean.slice(1);
  else rel = path.relative(root, path.join(path.dirname(pageFile), clean));
  const abs = path.join(root, rel);
  // Containment: never read outside the built site.
  if (!(abs === root || abs.startsWith(root + path.sep))) return null;
  return abs;
}

function isRedirectStub(html) {
  return /<meta\b[^>]*http-equiv\s*=\s*["']refresh["'][^>]*content\s*=\s*["']0\s*;\s*url=/i.test(html);
}

function localRefs(html) {
  const refs = [];
  let m;
  const linkRe = /<link\b[^>]*>/gi;
  while ((m = linkRe.exec(html)) !== null) {
    const tag = m[0];
    if (!/\brel\s*=\s*["'][^"']*\bstylesheet\b/i.test(tag)) continue;
    const href = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);
    if (href) refs.push(href[1]);
  }
  const scriptRe = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi;
  while ((m = scriptRe.exec(html)) !== null) refs.push(m[1]);
  return refs;
}

const pages = walk(root, []);
const sizes = []; // { bytes, rel }
let stubs = 0;
const missing = [];
const assetPages = new Map(); // abs -> {bytes, rel, pages}

for (const page of pages.sort()) {
  const html = fs.readFileSync(page, "utf8");
  if (isRedirectStub(html)) {
    stubs += 1;
    continue;
  }
  const relPage = path.relative(root, page);
  const seen = new Set();
  let total = fs.statSync(page).size;
  for (const ref of localRefs(html)) {
    const abs = resolveLocal(page, ref);
    if (!abs || seen.has(abs)) continue;
    seen.add(abs);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      const bytes = fs.statSync(abs).size;
      total += bytes;
      const rec = assetPages.get(abs) || { bytes, rel: path.relative(root, abs), pages: 0 };
      rec.pages += 1;
      assetPages.set(abs, rec);
    } else {
      missing.push(relPage + " -> " + ref);
    }
  }
  sizes.push({ bytes: total, file: relPage });
}

if (sizes.length === 0) {
  console.error("FAIL: no content pages found under " + root + " (redirect stubs excluded) — is this a built _site?");
  process.exit(1);
}

sizes.sort((a, b) => a.bytes - b.bytes);
const n = sizes.length;
const median = n % 2 === 1 ? sizes[(n - 1) / 2].bytes : (sizes[n / 2 - 1].bytes + sizes[n / 2].bytes) / 2;
const p90 = sizes[Math.max(0, Math.ceil(0.9 * n) - 1)].bytes;
const max = sizes[n - 1];
const min = sizes[0];
const kib = (b) => (b / 1024).toFixed(1) + " KiB";
const log = manifestOnly ? (...a) => console.error(...a) : (...a) => console.log(...a);

log("check-transfer-size: " + n + " content pages (" + stubs + " redirect stubs excluded) under " + root);
log("  median " + kib(median) + "  (" + Math.round(median) + " B; threshold " + kib(THRESHOLD_MEDIAN_BYTES) + ")");
log("  p90    " + kib(p90) + "  (" + p90 + " B)");
log("  max    " + kib(max.bytes) + "  (" + max.bytes + " B; threshold " + kib(THRESHOLD_MAX_BYTES) + ")  " + max.file);
log("  min    " + kib(min.bytes) + "  (" + min.bytes + " B)  " + min.file);

const medHead = THRESHOLD_MEDIAN_BYTES - median;
const maxHead = THRESHOLD_MAX_BYTES - max.bytes;
const medPct = (medHead / THRESHOLD_MEDIAN_BYTES) * 100;
const maxPct = (maxHead / THRESHOLD_MAX_BYTES) * 100;
log("  headroom median " + Math.round(medHead) + " B (" + medPct.toFixed(2) + "% of " + THRESHOLD_MEDIAN_BYTES + " B threshold)");
log("  headroom max    " + maxHead + " B (" + maxPct.toFixed(2) + "% of " + THRESHOLD_MAX_BYTES + " B threshold)");

let failed = false;
const lowHead = [];
if (medHead >= 0 && medPct < 5) lowHead.push("median " + Math.round(medHead) + " B (" + medPct.toFixed(2) + "%)");
if (maxHead >= 0 && maxPct < 5) lowHead.push("max " + maxHead + " B (" + maxPct.toFixed(2) + "%)");
if (lowHead.length > 0) {
  const msg = "WARN: transfer budget headroom below 5% — " + lowHead.join("; ") + " (#232; --strict-headroom fails here)";
  if (STRICT_HEADROOM) { failed = true; console.error("FAIL: " + msg); }
  else console.error(msg);
}

if (manifestIdx >= 0) {
  const assets = [...assetPages.values()].sort((a, b) => b.bytes - a.bytes || a.rel.localeCompare(b.rel));
  if (manifestOnly) {
    console.log("# per-feature size manifest (#232): <path> <bytes> B  # referenced by N pages");
    for (const a of assets) console.log(a.rel + " " + a.bytes + " B  # referenced by " + a.pages + " pages");
  } else if (manifestFile) {
    let text;
    try { text = fs.readFileSync(path.resolve(manifestFile), "utf8"); }
    catch (e) { failed = true; console.error("FAIL: cannot read manifest " + manifestFile + ": " + e.message); text = ""; }
    const want = new Map();
    for (const line of text.split(/\r?\n/)) {
      const t = line.split("#")[0].trim();
      if (!t) continue;
      const m = t.match(/^(\S+)\s+(\d+)\s*B$/);
      if (!m) { failed = true; console.error("FAIL: unparseable manifest line: " + line.trim()); continue; }
      want.set(m[1], Number(m[2]));
    }
    const have = new Map(assets.map((a) => [a.rel, a.bytes]));
    for (const [rel, bytes] of have) {
      if (!want.has(rel)) { failed = true; console.error("FAIL: unmanifested asset " + rel + " (" + bytes + " B) — cite its feature bytes in the manifest first (#232)"); }
      else if (want.get(rel) !== bytes) { failed = true; console.error("FAIL: manifest size mismatch " + rel + ": manifest " + want.get(rel) + " B vs built " + bytes + " B (#232)"); }
    }
    for (const rel of want.keys()) if (!have.has(rel)) console.error("WARN: manifested asset no longer referenced: " + rel + " (#232 manifest)");
    if (!failed) console.log("  manifest OK: " + want.size + " asset(s) match built sizes (" + manifestFile + ")");
  }
}

if (missing.length > 0) {
  failed = true;
  console.error("FAIL: " + missing.length + " locally-referenced CSS/JS asset(s) not found in " + root + ":");
  for (const line of missing.slice(0, 20)) console.error("  " + line);
  if (missing.length > 20) console.error("  ... and " + (missing.length - 20) + " more");
}
if (median > THRESHOLD_MEDIAN_BYTES) {
  failed = true;
  console.error("FAIL: median " + kib(median) + " exceeds threshold " + kib(THRESHOLD_MEDIAN_BYTES) + " (" + THRESHOLD_MEDIAN_BYTES + " B)");
}
const overMax = sizes.filter((s) => s.bytes > THRESHOLD_MAX_BYTES);
if (overMax.length > 0) {
  failed = true;
  console.error("FAIL: " + overMax.length + " page(s) exceed max threshold " + kib(THRESHOLD_MAX_BYTES) + " (" + THRESHOLD_MAX_BYTES + " B):");
  for (const s of overMax) console.error("  " + kib(s.bytes) + "  " + s.file);
}

if (failed) {
  (manifestOnly ? console.error : console.error)("RESULT: FAIL — per-page transfer-size budget exceeded (see above)");
  process.exit(1);
}
(manifestOnly ? console.error : console.log)("RESULT: PASS — median and max within budget at a2161b0/#121 + #128/#153 baseline (408797 B / 478001 B)");
process.exit(0);
