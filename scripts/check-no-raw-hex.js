#!/usr/bin/env node
/*
 * No raw hex outside the token layer (issue #109).
 *
 * WHY. CLAUDE.md's token rule ("every colour is a token in theme.css; canvas
 * code reads tokens at draw time via THEME / Guide.themeColors()") had no
 * guard. The kit fallbacks are the live risk, not an aesthetic one: a
 * `css(...) || '#hex'` chain is correct only while every field stays a
 * fallback behind a token read, and nothing distinguished that from the
 * bare-paint form `ctx.fillStyle = '#ff0000'`, which freezes one theme's
 * colour into a repaint that should have followed the reader's theme
 * choice. This check makes the distinction mechanical.
 *
 * WHAT IS CHECKED. Every hex colour literal (`'#[0-9a-fA-F]{3,8}'` in a JS
 * string, or a bare `#[0-9a-fA-F]{3,8}` in CSS) in:
 *   - assets/js/*.js
 *   - assets/css/*.css (excluding theme.css)
 *   - inline <script> bodies and <style> blocks of _includes/*.html and
 *     _layouts/*.html, and <meta name="theme-color"> tags there
 * Page-inline scripts/styles under ai/, vision/ and math/ are deliberately
 * out of scope: there are ~270 of them, they use THEME.ink() already, and
 * this guard's evidence base is the shared kit/CSS layer where a frozen
 * hex propagates to every page that loads it. Scanning pages is a
 * follow-up, not a silent gap — the scope is stated here so a reader does
 * not over-read a PASS.
 *
 * Comments are blanked before scanning (the blankJs approach from
 * check-no-math-random.js, reused here), so documenting a colour in a
 * comment does not trip the check and a hex mentioned only in prose is
 * not an offence. `#99`-style issue references are not hex literals (no
 * matching quote context / too short) and are never matched.
 *
 * ENUMERATED ALLOWANCES. The checker FAILS on any scanned hex that is not
 * in one of these forms. "File:line" below is the state at #109; a new
 * hit must either fit a syntactic form (i)/(iii)/(v) or be added here as
 * an enumerated constant/table (ii) with its file:line — never by widening
 * a regex to judgement.
 *
 *   (i) Fallback chains ending in a hex. The line contains `||` before the
 *       hex (the hex is only reached when every token/option read failed):
 *         assets/js/guide-core.js:162-185,188  css('--…') || '#…'
 *         assets/js/guide-core.js:633          opts.colorLow || c.tint || '#…'
 *         assets/js/guide-plot3d.js:32-34      css('--…') || '#…'
 *         assets/js/serving-sim.js:391-395     opts.…Color || c.… || '#…'
 *         assets/js/serving-sim.js:411,413     c.… || '#…' (paint via fallback)
 *       The `v(name, '#hex')` helper-call form in serving-sim.js:435-441
 *       is the same idiom one level down (`v` returns its second argument
 *       when the CSS read is empty) and is covered syntactically by (ii).
 *
 *   (ii) Enumerated fallback constants/tables. Named, documented tables
 *       whose entries are the light-scheme values used only when theme.css
 *       never loaded; every entry is listed here, file:line:
 *         assets/js/guide-core.js:40    SERIES_FALLBACK (7 series slots)
 *         assets/js/llm-guide.js:17     LLMG_LOCAL (accent/text/divider set)
 *         assets/js/calc-viz.js:34      guideColors() no-Guide fallback object
 *         assets/js/serving-sim.js:435-441  v('--…', '#…') fallback args
 *         assets/js/preferences.js:50   THEME_COLOR {light,dark}
 *         _includes/theme-boot.html:40  THEME_COLOR {light,dark} (same pair)
 *         assets/js/lie-viz.js:789      { text: '#0c1118' } no-Guide fallback
 *       Adding a constant here means it is a palette fallback table, not
 *       paint: route it through a __||__ token read or a variable, never
 *       assign the literal to fillStyle/strokeStyle/shadowColor.
 *
 *   (iii) <meta name="theme-color"> hex (browser chrome, not page paint):
 *         _includes/guide-head.html:38-39, _includes/llm-head.html:24-25,
 *         _layouts/default.html:24-25, _layouts/redirect.html:34-35
 *
 *   (iv) Exempt files, by role: assets/css/theme.css (the token source)
 *        and assets/js/theme-tokens.js (the THEME.ink mapping table).
 *        These are the only two files allowed to own raw hex unconditionally.
 *
 *   (v) CSS outside theme.css: none today (assets/css/*.css and the
 *       _layouts/*.html style blocks are hex-free except redirect.html).
 *       _layouts/redirect.html:39,41,43,44 is a self-contained stub with
 *       no stylesheet link by design (see its header comment); its inline
 *       colours are enumerated here as a palette table alongside (iii).
 *
 * FAILS ON (the offence forms):
 *   (a) JS: a hex literal in paint position —
 *       `(fillStyle|strokeStyle|shadowColor) = '#…'` with no `||` fallback
 *       on the line; or any other bare hex string literal not covered by
 *       (i)/(ii) — e.g. a palette array/object that feeds a draw function
 *       without a token read behind it.
 *   (b) CSS: any hex in assets/css/*.css other than theme.css.
 *
 * Known limits, deliberately not chased: hex built by concatenation
 * ('#' + 'ff0000'), rgb()/hsl() literals, and named colours. None is the
 * mistake this guard exists for; all would be obfuscation, not slips.
 *
 * Usage: node scripts/check-no-raw-hex.js [root|file]
 *   With no argument, scans this repo. The optional argument points the
 *   same check at another tree (or a single .js/.css/.html file), which
 *   is how the red case is exercised on a scratch fixture without
 *   touching real content.
 *
 * Exit 0 when every scanned hex fits an enumerated allowance; exit 1
 * otherwise, listing file:line for each offence.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const REPO_ROOT = path.join(__dirname, "..");

// Files that own raw hex by role (allowance iv).
const EXEMPT_FILES = new Set([
  "assets/css/theme.css",
  "assets/js/theme-tokens.js",
]);

// Enumerated fallback constants/tables (allowance ii/v): file -> lines on
// which a hex is permitted without a `||` fallback on the line. The
// redirect stub's inline style block is allowance (v).
const ENUMERATED = {
  "assets/js/guide-core.js": [40],
  "assets/js/llm-guide.js": [17],
  "assets/js/calc-viz.js": [34],
  "assets/js/serving-sim.js": [435, 436, 437, 438, 439, 440, 441],
  "assets/js/preferences.js": [50],
  "_includes/theme-boot.html": [40],
  "assets/js/lie-viz.js": [789],
  "_layouts/redirect.html": [39, 41, 43, 44],
};

const SCAN_DIRS = ["assets/js", "assets/css", "_includes", "_layouts"];
const SKIP_DIRS = new Set([".git", "_site", ".kilo", "vendor", "node_modules", ".worktrees"]);

const HEX_IN_STRING = /['"]#([0-9a-fA-F]{3,8})['"]/g;
const HEX_BARE = /#([0-9a-fA-F]{3,8})\b/g;
const PAINT_ASSIGN = /\b(fillStyle|strokeStyle|shadowColor)\s*=\s*['"]#([0-9a-fA-F]{3,8})['"]/g;

// Blank out comments in JS source, preserving newlines (and therefore line
// numbers). Copied from check-no-math-random.js so the two guards blank
// identically: string contents (including the hex literals we scan for)
// stay intact; only // and /* */ comment text is replaced with spaces.
function blankJsComments(src) {
  const out = src.split("");
  const blank = (i) => { if (out[i] !== "\n") out[i] = " "; };
  const stack = [{ type: "code", expr: false, depth: 0 }];
  let i = 0;
  while (i < src.length) {
    const frame = stack[stack.length - 1];
    const c = src[i], n = src[i + 1] || "";
    if (frame.type === "template") {
      if (c === "\\") { i += 2; continue; }
      if (c === "`") { stack.pop(); i++; continue; }
      if (c === "$" && n === "{") { stack.push({ type: "code", expr: true, depth: 0 }); i += 2; continue; }
      i++; continue;
    }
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
    if (c === "'" || c === '"' || c === "`") {
      const q = c; i++;
      if (q === "`") { stack.push({ type: "template" }); continue; }
      while (i < src.length && src[i] !== q && src[i] !== "\n") {
        if (src[i] === "\\") { i += 2; continue; }
        i++;
      }
      if (i < src.length && src[i] === q) i++;
      continue;
    }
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

// Blank /* */ comments in CSS, preserving newlines.
function blankCssComments(src) {
  const out = src.split("");
  const blank = (i) => { if (out[i] !== "\n") out[i] = " "; };
  let i = 0;
  while (i < src.length) {
    if (src[i] === "/" && src[i + 1] === "*") {
      blank(i); blank(i + 1); i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) { blank(i); i++; }
      if (i < src.length) { blank(i); blank(i + 1); i += 2; }
      continue;
    }
    i++;
  }
  return out.join("");
}

// For .html files, keep only inline <script> bodies, inline <style> blocks
// and <meta name="theme-color"> tags; blank everything else, preserving
// newlines so line numbers still refer to the page.
function htmlRegionsOnly(html) {
  const out = html.split("").map((ch) => (ch === "\n" ? "\n" : " "));
  let m;
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  while ((m = scriptRe.exec(html)) !== null) {
    if (/\bsrc\s*=/.test(m[1])) continue;
    const start = m.index + m[0].indexOf(">") + 1;
    for (let i = start; i < start + m[2].length; i++) out[i] = html[i];
  }
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  while ((m = styleRe.exec(html)) !== null) {
    const start = m.index + m[0].indexOf(">") + 1;
    for (let i = start; i < start + m[1].length; i++) out[i] = html[i];
  }
  const metaRe = /<meta\b[^>]*\bname\s*=\s*["']theme-color["'][^>]*>/gi;
  while ((m = metaRe.exec(html)) !== null) {
    for (let i = m.index; i < m.index + m[0].length; i++) out[i] = html[i];
  }
  return out.join("");
}

// Liquid/Jekyll comments ({%- comment -%} ... {%- endcomment -%}) are not
// shipped; blank them before scanning an .html region.
function blankLiquidComments(src) {
  return src.replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, (s) =>
    s.replace(/[^\n]/g, " "));
}

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (text[i] === "\n") line++;
  return line;
}

function isEnumerated(relPath, line) {
  const lines = ENUMERATED[relPath];
  return !!lines && lines.includes(line);
}

// Scan one already-comment-blanked text (the shape check-no-math-random
// calls "masked" — here comments are blanked but string literals are kept,
// because the hex literals are themselves string literals). `kind` is
// "js", "css" or "html".
function hitsInText(text, rawLines, relPath, kind) {
  const offences = [];
  const allowed = [];
  if (kind === "css") {
    HEX_BARE.lastIndex = 0;
    let m;
    while ((m = HEX_BARE.exec(text)) !== null) {
      const line = lineOf(text, m.index);
      if (isEnumerated(relPath, line)) allowed.push({ file: relPath, line, text: rawLines[line - 1].trim().slice(0, 120), why: "enumerated" });
      else offences.push({ file: relPath, line, text: rawLines[line - 1].trim().slice(0, 120) });
    }
    return { offences, allowed };
  }
  // JS / HTML-script regions: hex literals are quoted strings.
  HEX_IN_STRING.lastIndex = 0;
  let m;
  // Index of every paint assignment, so a hex reached as
  // `ctx.fillStyle = c.text || '#…'` is recognised as paint-with-fallback
  // (allowance i) while `ctx.fillStyle = '#…'` is an offence (form a).
  const paintIdx = new Set();
  PAINT_ASSIGN.lastIndex = 0;
  let p;
  while ((p = PAINT_ASSIGN.exec(text)) !== null) paintIdx.add(p.index);
  HEX_IN_STRING.lastIndex = 0;
  while ((m = HEX_IN_STRING.exec(text)) !== null) {
    const line = lineOf(text, m.index);
    const lineText = rawLines[line - 1] || "";
    const hexIndex = m.index;
    // Allowance (i): a `||` fallback chain on the same line before the hex.
    const lineStart = text.lastIndexOf("\n", hexIndex) + 1;
    const beforeOnLine = text.slice(lineStart, hexIndex);
    if (beforeOnLine.includes("||")) {
      allowed.push({ file: relPath, line, text: lineText.trim().slice(0, 120), why: "fallback" });
      continue;
    }
    // Allowance (iii): <meta name="theme-color"> (the line is a meta tag).
    if (kind === "html" && lineText.includes('name="theme-color"')) {
      allowed.push({ file: relPath, line, text: lineText.trim().slice(0, 120), why: "meta" });
      continue;
    }
    // Allowance (ii)/(v): enumerated constant/table on this exact line.
    if (isEnumerated(relPath, line)) {
      allowed.push({ file: relPath, line, text: lineText.trim().slice(0, 120), why: "enumerated" });
      continue;
    }
    offences.push({ file: relPath, line, text: lineText.trim().slice(0, 120) });
  }
  // CSS inside an HTML <style> block: bare hex, same rule as .css files.
  if (kind === "html") {
    HEX_BARE.lastIndex = 0;
    let b;
    while ((b = HEX_BARE.exec(text)) !== null) {
      // Skip hits already accounted for as quoted JS strings / meta tags.
      const ch = text[b.index - 1] || "";
      if (ch === "'" || ch === '"') continue;
      const line = lineOf(text, b.index);
      const lineText = rawLines[line - 1] || "";
      if (lineText.includes('name="theme-color"')) {
        allowed.push({ file: relPath, line, text: lineText.trim().slice(0, 120), why: "meta" });
        continue;
      }
      if (isEnumerated(relPath, line)) {
        allowed.push({ file: relPath, line, text: lineText.trim().slice(0, 120), why: "enumerated" });
        continue;
      }
      offences.push({ file: relPath, line, text: lineText.trim().slice(0, 120) });
    }
  }
  return { offences, allowed };
}

function hitsInFile(absPath, relPath) {
  const raw = fs.readFileSync(absPath, "utf8");
  const rawLines = raw.split("\n");
  if (EXEMPT_FILES.has(relPath)) return { offences: [], allowed: [] };
  if (relPath.endsWith(".css")) {
    return hitsInText(blankCssComments(raw), rawLines, relPath, "css");
  }
  if (relPath.endsWith(".js")) {
    return hitsInText(blankJsComments(raw), rawLines, relPath, "js");
  }
  if (relPath.endsWith(".html")) {
    const region = blankLiquidComments(htmlRegionsOnly(raw));
    return hitsInText(blankJsComments(region), rawLines, relPath, "html");
  }
  return { offences: [], allowed: [] };
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(html|js|css)$/.test(e.name)) out.push(p);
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
  files = /\.(html|js|css)$/.test(root) ? [root] : [];
} else {
  files = [];
  for (const d of SCAN_DIRS) {
    const abs = path.join(root, d);
    if (fs.existsSync(abs)) walk(abs, files);
  }
  // An explicit non-repo root may use a bare layout (a flat scratch tree
  // is scanned whole).
  if (!isRepoRoot && files.length === 0) walk(root, files);
}

const rel = (abs) => path.relative(root, abs).split(path.sep).join("/") || path.basename(abs);
const offences = [];
const allowedHits = [];

for (const file of files) {
  const r = rel(file);
  // Exempt files still need their contents counted for the report.
  const { offences: fOff, allowed: fAllowed } = hitsInFile(file, r);
  for (const o of fOff) offences.push(o);
  for (const a of fAllowed) allowedHits.push(a);
}

// Staleness: every enumerated line must still carry a hex, so the table in
// the header cannot rot into a blanket exemption for a line that moved.
const stale = [];
if (isRepoRoot) {
  for (const [file, lines] of Object.entries(ENUMERATED)) {
    const abs = path.join(root, file);
    if (!fs.existsSync(abs)) {
      stale.push({ file, reason: "enumerated file no longer exists — remove its entry above" });
      continue;
    }
    const text = fs.readFileSync(abs, "utf8");
    for (const ln of lines) {
      const lineText = (text.split("\n")[ln - 1] || "");
      if (!/#[0-9a-fA-F]{3,8}\b/.test(lineText)) {
        stale.push({ file: file + ":" + ln, reason: "enumerated line no longer carries a hex — remove the entry above" });
      }
    }
  }
}

if (offences.length || stale.length) {
  if (offences.length) {
    console.log("FAIL: " + offences.length + " raw-hex site(s) outside the enumerated allowances\n");
    for (const o of offences.slice(0, 60)) console.log("  " + o.file + ":" + o.line + "  " + o.text);
    if (offences.length > 60) console.log("  … and " + (offences.length - 60) + " more");
    console.log("\nRead the token at draw time (css('--…') || '#…', THEME.ink(), or");
    console.log("Guide.themeColors()) instead of painting a literal; a genuinely new");
    console.log("fallback constant must be enumerated in this file's header with file:line.");
  }
  if (stale.length) {
    if (offences.length) console.log();
    console.log("FAIL: " + stale.length + " stale enumerated entr" + (stale.length === 1 ? "y" : "ies") + "\n");
    for (const s of stale) console.log("  " + s.file + "  — " + s.reason);
  }
  process.exit(1);
}

const byWhy = {};
for (const a of allowedHits) byWhy[a.why] = (byWhy[a.why] || 0) + 1;
const parts = Object.entries(byWhy).sort().map(([k, v]) => v + " " + k).join(", ");
console.log(
  "PASS: no raw hex outside the enumerated allowances" +
  (allowedHits.length ? " (" + allowedHits.length + " allowed hex site(s): " + parts + ")" : "")
);
