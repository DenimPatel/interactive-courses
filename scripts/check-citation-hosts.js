#!/usr/bin/env node
/*
 * Inventory of external citation hosts in the source, with per-host counts.
 *
 * WHY THIS EXISTS. The site cites other people's work — arXiv papers, vendor
 * docs, lectures, videos — and every one of those links can rot silently:
 * htmlproofer runs with --disable-external (see CLAUDE.md), so a dead or
 * moved citation host is never noticed by the build. Before anyone can judge
 * the concentration risk of those citations (or decide that a host should be
 * kept, mirrored, or dropped — a separate human decision), there has to be a
 * plain inventory of which hosts are cited and how often. That is all this
 * script is: an information tool, not a gate. It always exits 0 on success
 * and never fails a build.
 *
 * WHAT COUNTS. Link targets only: `href="http(s)://..."` / `href='...'` HTML
 * attributes and Markdown `](http(s)://...)` link destinations, matched by
 * pattern in source files. The hostname is extracted from each matched URL
 * and occurrences are counted (not unique URLs), sorted by count descending.
 * Bare URLs mentioned in prose, in JavaScript string literals, or in data
 * files are not link targets and are not counted here.
 *
 * WHAT IS DELIBERATELY EXCLUDED. The single runtime CDN host,
 * cdn.jsdelivr.net, which serves the KaTeX and Plotly script/stylesheet loads
 * every guide page depends on. Those are runtime assets, not citations, and
 * they are already tracked as a load-bearing dependency (see issue #70, SRI
 * pinning). The two KaTeX stylesheet `<link href>` loads in the shared heads
 * do match the href pattern, so they are excluded by host here and reported
 * separately at the end; the `<script src>` loads are not hrefs in the first
 * place and never match.
 *
 * SCOPE (explicit, and the same scope the fragility inventory used).
 * Directories: ai/, vision/, math/, _includes/, _layouts/, _data/. Root
 * files: index.md, 404.html. Extensions: .html, .md, .js, .yml, .yaml.
 * Excluded everywhere below them: _site/, .git/, vendor/, node_modules/,
 * .kilo/, .worktrees/. Not scanned: assets/ (runtime JS/CSS, not guide
 * prose), scripts/ (the tooling itself), _templates/ (scaffolding), and the
 * root docs/config — none of those are citation-bearing guide content.
 * A scope directory that is missing or unreadable is reported on stderr
 * and skipped; the inventory still prints whatever was scanned and exits 0.
 *
 * Usage: node scripts/check-citation-hosts.js
 */
"use strict";

const fs = require("fs");
const path = require("path");

const DIRS = ["ai", "vision", "math", "_includes", "_layouts", "_data"];
const ROOT_FILES = ["index.md", "404.html"];
const SKIP_DIRS = new Set([".git", "_site", "vendor", "node_modules", ".kilo", ".worktrees"]);
const EXT_RE = /\.(html|md|js|yml|yaml)$/i;

// Runtime CDN host, excluded by design (see header): KaTeX/Plotly loads are
// runtime assets to pin and integrity-check, not citations to inventory.
const EXCLUDED_HOSTS = new Set(["cdn.jsdelivr.net"]);

const HREF_RE = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
const MD_RE = /\]\((https?:\/\/[^)\s]+)\)/g;

function walk(dir, out) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (err) {
    console.error("warning: cannot read directory " + dir + " (" + err.message + "); skipped");
    return out;
  }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXT_RE.test(e.name)) out.push(p);
  }
  return out;
}

const files = [];
for (const d of DIRS) {
  if (fs.existsSync(d)) walk(d, files);
  else console.error("warning: scope directory " + d + " not found; skipped");
}
for (const f of ROOT_FILES) {
  if (fs.existsSync(f)) files.push(f);
  else console.error("warning: scope file " + f + " not found; skipped");
}
files.sort();

const counts = new Map();
let excludedCdn = 0;

function hostnameOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

for (const file of files) {
  let src;
  try {
    src = fs.readFileSync(file, "utf8");
  } catch (err) {
    console.error("warning: cannot read " + file + " (" + err.message + "); skipped");
    continue;
  }
  for (const re of [HREF_RE, MD_RE]) {
    for (const m of src.matchAll(re)) {
      const host = hostnameOf(m[1]);
      if (!host) continue;
      if (EXCLUDED_HOSTS.has(host)) {
        excludedCdn += 1;
        continue;
      }
      counts.set(host, (counts.get(host) || 0) + 1);
    }
  }
}

const rows = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const total = rows.reduce((sum, [, n]) => sum + n, 0);
const width = String(total).length;

console.log("External citation hosts in source (href / Markdown link targets)");
console.log("Scope: " + DIRS.join(", ") + "/ + " + ROOT_FILES.join(", ") +
  " (.html/.md/.js/.yml/.yaml; excluding _site/, .git/, vendor/)");
console.log("Files scanned: " + files.length);
console.log("");
for (const [host, n] of rows) {
  console.log(String(n).padStart(width) + "  " + host);
}
console.log("");
console.log("Total: " + total + " citation link(s) to " + rows.length + " host(s)");
console.log("Excluded runtime CDN host cdn.jsdelivr.net: " + excludedCdn +
  " href occurrence(s) (KaTeX/Plotly loads; not counted above)");
