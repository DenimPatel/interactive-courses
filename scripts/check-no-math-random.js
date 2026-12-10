#!/usr/bin/env node
/*
 * No unseeded randomness in demos: executable `Math.random` is forbidden
 * outside an explicit legacy allowlist (issue #10).
 *
 * WHY THIS NEEDS A GUARD RATHER THAN A REVIEW CONVENTION. The house rule
 * (CLAUDE.md: "Every stochastic demo draws through Prob.rng, never
 * Math.random()") exists so a reload reproduces the same scenario and a
 * screenshot test means something. It was violated in the kit itself —
 * GuideMath.gaussianNoise drew from Math.random() — and in 100+ legacy
 * page sites, none of which a skim of a diff would flag: the call looks
 * like ordinary demo code. The kit site is fixed by #10; this check is
 * what keeps it (and every assets/js domain layer) from regressing, and
 * what makes the remaining legacy debt enumerable instead of legendary.
 *
 * WHAT IS CHECKED. Executable `Math.random` references (call or bare
 * reference, e.g. `var _rand = Math.random;`) in:
 *   - every .js file under assets/js/
 *   - inline <script> bodies of every .html page under ai/, vision/,
 *     math/, _includes/ and _layouts/
 * Comments and string/template-literal text are blanked before matching,
 * so documenting the rule ("never Math.random()") does not trip it, and
 * prose outside <script> bodies in a page is not scanned at all. This
 * script itself lives in scripts/, which is deliberately not a scan
 * root: numerics harnesses are not demos, and this file must be able to
 * name the pattern it searches for.
 *
 * THE ALLOWLIST. Legacy MVG/NLO pages (and the older llm-training pages
 * and the kit demo) predate the guide kit and still draw unseeded; they
 * are enumerated below file by file, not by directory, so a new page in
 * the same series is flagged the day it is written. An entry is removed
 * only by the migration issue that seeds that file (#41 migrates the
 * four densest MVG pages and removes their entries). A stale entry — a
 * file that no longer exists or no longer contains an executable hit —
 * fails the check, so the allowlist cannot rot into a blanket exemption.
 *
 * Known limits, deliberately not chased: `Math["random"]()` bracket
 * evasion and regex literals whose text contains the pattern. Neither
 * occurs in this tree; both would be obfuscation, not mistakes.
 *
 * Usage: node scripts/check-no-math-random.js [root|file]
 *   With no argument, scans this repo. The optional argument points the
 *   same check at another tree (or a single .js/.html file), which is
 *   how the red case is exercised on a scratch fixture without touching
 *   real content. Allowlist paths are repo-relative; when scanning an
 *   explicit root, stale-entry failures apply only to allowlisted files
 *   present in that tree.
 *
 * Exit 0 when every executable hit is allowlisted and no allowlist entry
 * is stale; exit 1 otherwise, listing file:line for each offence.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const REPO_ROOT = path.join(__dirname, "..");

// Repo-relative POSIX path -> why it is still allowed to draw unseeded.
const ALLOWLIST = {
  // Legacy multi-view-geometry pages: inline scripts only, no kit.
  // Seeded-RNG migration is tracked separately; #41 takes the four
  // densest (ransac, sfm-pipelines, pnp, calibration) first.
  "vision/multi-view-geometry/beyond/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/calibration/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41)",
  "vision/multi-view-geometry/epipolar/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/factorization/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/homography/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/pnp/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41)",
  "vision/multi-view-geometry/ransac/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41)",
  "vision/multi-view-geometry/self-calibration/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/sfm/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/sfm-pipelines/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41)",
  "vision/multi-view-geometry/triangulation/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  "vision/multi-view-geometry/trifocal/index.html": "legacy MVG page, seeded-RNG migration tracked separately (#41 covers ransac/sfm-pipelines/pnp/calibration)",
  // Legacy nonlinear-optimization pages: same inline-only shape.
  "vision/nonlinear-optimization/3d-rotations/index.html": "legacy NLO page, seeded-RNG migration tracked separately",
  "vision/nonlinear-optimization/gradient-descent/index.html": "legacy NLO page, seeded-RNG migration tracked separately",
  "vision/nonlinear-optimization/pose-graph/index.html": "legacy NLO page, seeded-RNG migration tracked separately",
  "vision/nonlinear-optimization/rotations/index.html": "legacy NLO page, seeded-RNG migration tracked separately",
  "vision/nonlinear-optimization/slam/index.html": "legacy NLO page, seeded-RNG migration tracked separately",
  // Older llm-training pages predate the kit's seeded-RNG discipline and
  // use window.LLMG, not window.Guide; allowlisted here by #10 rather
  // than migrated opportunistically in the same change.
  "ai/llm-training/architecture/index.html": "legacy llm-training page, allowlisted by #10 pending seeded-RNG migration",
  "ai/llm-training/evaluation/index.html": "legacy llm-training page, allowlisted by #10 pending seeded-RNG migration",
  "ai/llm-training/language-models/index.html": "legacy llm-training page, allowlisted by #10 pending seeded-RNG migration",
  "ai/llm-training/pretraining/index.html": "legacy llm-training page, allowlisted by #10 pending seeded-RNG migration",
  "ai/llm-training/reasoning/index.html": "legacy llm-training page, allowlisted by #10 pending seeded-RNG migration",
  // The kit demo's slider initialisation; not a stochastic demo, but it
  // is executable and unseeded today, so it is enumerated, not hidden.
  "vision/guide-kit-demo/bar-chart/index.html": "legacy kit-demo page, allowlisted by #10 pending seeded-RNG migration"
};

const SCAN_DIRS = ["assets/js", "ai", "vision", "math", "_includes", "_layouts"];
const SKIP_DIRS = new Set([".git", "_site", ".kilo", "vendor", "node_modules", ".worktrees"]);

// Blank out comments and string/template-literal text in JS source,
// preserving newlines (and therefore line numbers). Template `${...}`
// expressions stay live: code inside them is executable.
function blankJs(src) {
  const out = src.split("");
  const blank = (i) => { if (out[i] !== "\n") out[i] = " "; };
  // Frame stack: {type:"code", expr:boolean, depth:number} or {type:"template"}.
  const stack = [{ type: "code", expr: false, depth: 0 }];
  let i = 0;
  while (i < src.length) {
    const frame = stack[stack.length - 1];
    const c = src[i], n = src[i + 1] || "";
    if (frame.type === "template") {
      if (c === "\\") { blank(i); if (i + 1 < src.length) blank(i + 1); i += 2; continue; }
      if (c === "`") { blank(i); stack.pop(); i++; continue; }
      if (c === "$" && n === "{") { blank(i); blank(i + 1); stack.push({ type: "code", expr: true, depth: 0 }); i += 2; continue; }
      blank(i); i++; continue;
    }
    // code frame
    if (c === "/" && n === "/") {
      while (i < src.length && src[i] !== "\n") { blank(i); i++; }
      continue;
    }
    if (c === "/" && n === "*") {
      blank(i); blank(i + 1); i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) { blank(i); i++; }
      if (i < src.length) { blank(i); blank(i + 1); i += 2; }
      continue;
    }
    if (c === "'" || c === '"') {
      const q = c; blank(i); i++;
      while (i < src.length && src[i] !== q && src[i] !== "\n") {
        if (src[i] === "\\") { blank(i); if (i + 1 < src.length) blank(i + 1); i += 2; continue; }
        blank(i); i++;
      }
      if (i < src.length && src[i] === q) { blank(i); i++; }
      continue;
    }
    if (c === "`") { blank(i); stack.push({ type: "template" }); i++; continue; }
    if (frame.expr) {
      if (c === "{") frame.depth++;
      else if (c === "}") {
        if (frame.depth === 0) { stack.pop(); i++; continue; }
        frame.depth--;
      }
    }
    i++;
  }
  return out.join("");
}

// For .html files, keep only inline <script> bodies (a script tag with a
// src attribute has no body to scan); blank everything else, preserving
// newlines so line numbers still refer to the page.
function scriptBodiesOnly(html) {
  const out = html.split("").map((ch) => (ch === "\n" ? "\n" : " "));
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (/\bsrc\s*=/.test(m[1])) continue;
    const start = m.index + m[0].indexOf(">") + 1;
    for (let i = start; i < start + m[2].length; i++) out[i] = html[i];
  }
  return out.join("");
}

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (text[i] === "\n") line++;
  return line;
}

function hitsInFile(absPath) {
  const raw = fs.readFileSync(absPath, "utf8");
  const js = absPath.endsWith(".html") ? scriptBodiesOnly(raw) : raw;
  const masked = blankJs(js);
  const hits = [];
  const re = /\bMath\s*\.\s*random\b/g;
  let m;
  while ((m = re.exec(masked)) !== null) {
    hits.push({ line: lineOf(masked, m.index), text: raw.split("\n")[lineOf(masked, m.index) - 1].trim().slice(0, 120) });
  }
  return hits;
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(html|js)$/.test(e.name)) out.push(p);
  }
  return out;
}

const arg = process.argv[2];
const root = arg ? path.resolve(arg) : REPO_ROOT;
const isRepoRoot = root === REPO_ROOT;
if (!fs.existsSync(root)) {
  console.log("FAIL: no such path: " + root);
  process.exit(1);
}

let files;
if (fs.statSync(root).isFile()) {
  files = /\.(html|js)$/.test(root) ? [root] : [];
} else {
  files = [];
  for (const d of SCAN_DIRS) {
    const abs = path.join(root, d);
    if (fs.existsSync(abs)) walk(abs, files);
  }
  // An explicit non-repo root may use a bare layout (assets/js/... is
  // still honoured above; a flat scratch tree is scanned whole).
  if (!isRepoRoot && files.length === 0) walk(root, files);
}

const rel = (abs) => path.relative(root, abs).split(path.sep).join("/") || path.basename(abs);
const offences = [];
const allowlistedHits = new Map(); // relPath -> hit count
const present = new Set();

for (const file of files) {
  const r = rel(file);
  present.add(r);
  const hits = hitsInFile(file);
  if (hits.length === 0) continue;
  const allowed = Object.prototype.hasOwnProperty.call(ALLOWLIST, r);
  if (allowed) allowlistedHits.set(r, hits.length);
  else for (const h of hits) offences.push({ file: r, line: h.line, text: h.text });
}

// Stale allowlist entries: the migration that removes a site must also
// remove its entry, and this check enforces that it did.
const stale = [];
for (const entry of Object.keys(ALLOWLIST)) {
  if (allowlistedHits.has(entry)) continue;
  if (isRepoRoot) {
    stale.push({ file: entry, reason: fs.existsSync(path.join(root, entry)) ? "allowlisted but no executable Math.random remains — remove the entry" : "allowlisted file no longer exists — remove the entry" });
  } else if (present.has(entry)) {
    stale.push({ file: entry, reason: "allowlisted but no executable Math.random remains — remove the entry" });
  }
}

if (offences.length || stale.length) {
  if (offences.length) {
    console.log("FAIL: " + offences.length + " executable Math.random site(s) outside the legacy allowlist\n");
    for (const o of offences.slice(0, 60)) console.log("  " + o.file + ":" + o.line + "  " + o.text);
    if (offences.length > 60) console.log("  … and " + (offences.length - 60) + " more");
    console.log("\nDraw through a seeded RNG (Guide.seededRandom / Prob.rng), or — for a genuinely");
    console.log("legacy page that cannot migrate yet — enumerate it in ALLOWLIST above with a reason.");
  }
  if (stale.length) {
    if (offences.length) console.log();
    console.log("FAIL: " + stale.length + " stale allowlist entr" + (stale.length === 1 ? "y" : "ies") + "\n");
    for (const s of stale) console.log("  " + s.file + "  — " + s.reason);
  }
  process.exit(1);
}

const allowedTotal = [...allowlistedHits.values()].reduce((a, b) => a + b, 0);
console.log(
  "PASS: no executable Math.random outside the legacy allowlist" +
  (allowlistedHits.size
    ? " (" + allowedTotal + " site(s) in " + allowlistedHits.size + " allowlisted legacy file(s))"
    : "")
);
