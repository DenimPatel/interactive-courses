#!/usr/bin/env node
/*
 * KaTeX's auto-render only looks for the delimiters it is handed.
 *
 * WHY THIS NEEDS A GUARD. `renderMathInElement` takes a `delimiters` list and
 * scans for nothing else, so a page can be full of perfectly good LaTeX and
 * still show it as raw text — no console error, no failed request, nothing in
 * the rendered page that says so. That is exactly how `\(...\)` shipped
 * unrendered on the LLM-serving pages: the list named `$$` and `$` only, and
 * the five pages that wrote `\(E\)` showed `\(E\)` to the reader.
 *
 * Two things can regress, and both are silent:
 *
 *   1. The list loses a delimiter, or the two heads that carry it drift apart.
 *      `_includes/guide-head.html` (gated on `katex=true`) and
 *      `_includes/llm-head.html` (unconditional) each inline the same
 *      `onload` attribute; they are two copies of one contract, so they are
 *      compared byte-for-byte here.
 *   2. A page writes `\(` or `\[` math without loading KaTeX at all. The
 *      delimiters are then never scanned for, whatever the list says.
 *
 * WHAT IS DELIBERATELY NOT FLAGGED. `\\[2pt]` is LaTeX row spacing inside a
 * `$$...$$` matrix, not a display delimiter — the `(?<!\\)` lookbehind skips
 * it, and `$$` spans are removed before `\[` is looked for. `\(` inside
 * `<script>`, `<style>`, `<code>` and `<pre>` is a regex or a code sample
 * (auto-render's default `ignoredTags` skips those elements too), so those
 * regions are stripped first.
 *
 * Usage: node scripts/check-math-delimiters.js
 */
"use strict";

const fs = require("fs");
const path = require("path");

const HEADS = ["_includes/guide-head.html", "_includes/llm-head.html"];

// The four forms the site writes. `$$` must precede `$`: the first matching
// left delimiter wins, so a bare `$` listed first would eat `$$...$$`.
const REQUIRED = [
  { left: "$$", right: "$$", display: true },
  { left: "\\[", right: "\\]", display: true },
  { left: "\\(", right: "\\)", display: false },
  { left: "$", right: "$", display: false }
];

const failures = [];

// `\\` in the JS string literal is one backslash at runtime.
function unescapeJs(s) {
  return s.replace(/\\(.)/g, "$1");
}

function readHead(file) {
  if (!fs.existsSync(file)) {
    failures.push(file + ": missing");
    return null;
  }
  const src = fs.readFileSync(file, "utf8");
  const m = src.match(/onload="([^"]*renderMathInElement[^"]*)"/);
  if (!m) {
    failures.push(file + ": no renderMathInElement onload attribute");
    return null;
  }
  const attr = m[1];
  const delims = [];
  const re = /\{left:\s*'((?:[^'\\]|\\.)*)',\s*right:\s*'((?:[^'\\]|\\.)*)',\s*display:\s*(true|false)\}/g;
  let x;
  while ((x = re.exec(attr)) !== null) {
    delims.push({ left: unescapeJs(x[1]), right: unescapeJs(x[2]), display: x[3] === "true" });
  }
  return { attr, delims };
}

// --- 1. the two heads carry one delimiter list, and it is complete ----------

const heads = HEADS.map(readHead).filter(Boolean);

if (heads.length === HEADS.length) {
  const [a, b] = heads;
  if (a.attr !== b.attr) {
    failures.push(
      HEADS[0] + " and " + HEADS[1] + " configure renderMathInElement differently — " +
      "they are two copies of one contract and must stay in sync"
    );
  }
  for (const want of REQUIRED) {
    const got = a.delims.find((d) => d.left === want.left);
    if (!got) {
      failures.push(HEADS[0] + ": delimiter " + JSON.stringify(want.left) + " is not configured");
    } else if (got.right !== want.right || got.display !== want.display) {
      failures.push(
        HEADS[0] + ": delimiter " + JSON.stringify(want.left) + " is " +
        JSON.stringify(got.right) + "/display:" + got.display + ", expected " +
        JSON.stringify(want.right) + "/display:" + want.display
      );
    }
  }
  const order = a.delims.map((d) => d.left);
  if (order.indexOf("$$") > order.indexOf("$")) {
    failures.push(HEADS[0] + ": `$$` must be listed before `$` (first matching left delimiter wins)");
  }
}

// --- 2. no page writes `\(` / `\[` math without loading KaTeX ---------------

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "_site", "node_modules", "vendor"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".html") || e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

const pages = [];
for (const dir of ["ai", "vision", "math"]) if (fs.existsSync(dir)) walk(dir, pages);

let scanned = 0;
for (const file of pages) {
  const src = fs.readFileSync(file, "utf8");
  if (src.includes("katex=true") || src.includes("llm-head.html")) continue;
  scanned += 1;
  // Regions auto-render never descends into (its default ignoredTags), plus
  // the page's own <style> blocks.
  const body = src
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "")
    .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, "");
  // `$$...$$` is consumed whole before the scan resumes, so `\\[2pt]` inside
  // it is row spacing, not a display delimiter.
  const outsideDisplay = body.replace(/\$\$[\s\S]*?\$\$/g, "");
  if (/\\\(/.test(outsideDisplay)) {
    failures.push(file + ": uses `\\(` inline math but does not load KaTeX (no katex=true / llm-head.html)");
  }
  if (/(?<!\\)\\\[/.test(outsideDisplay)) {
    failures.push(file + ": uses `\\[` display math but does not load KaTeX (no katex=true / llm-head.html)");
  }
}

if (failures.length) {
  console.log("FAIL: " + failures.length + " math-delimiter problem(s)\n");
  for (const f of failures) console.log("  " + f);
  process.exit(1);
}

console.log(
  "PASS: both KaTeX heads configure the same four delimiters ($$, \\[, \\(, $) " +
  "and " + scanned + " KaTeX-free page(s) use none of them"
);
