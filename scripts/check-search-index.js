#!/usr/bin/env node
/*
 * Search-index freshness: the built index's url set must equal the
 * _data permalink set (#237; guards the #177 search index).
 *
 * WHY THIS EXISTS. Site search (#177, /search/) fetches a build-generated
 * index rendered by Jekyll from the Liquid template
 * `assets/data/search-index.json` into `_site/assets/data/search-index.json`.
 * The template iterates `site.data.sections` → each series file's `parts:`
 * then `appendix:`, so the index is correct by construction on a fresh
 * build — but a stale `_site` (part added/renamed in `_data/series/*.yml`
 * without a rebuild) silently serves search results for the old permalink
 * set: missing new parts, dead links for renamed ones. Like lint check 5
 * (permalink ↔ page), this guard makes that drift loud instead of silent.
 * It is fail-closed and JSON/YAML-line parse only — no browser, no build —
 * so it runs in well under 5s.
 *
 * GENERATION. Rebuild the index (and the whole site) with:
 *
 *     bundle exec jekyll build --safe --trace
 *
 * Source template: `assets/data/search-index.json` (Liquid, layout: null).
 * Built file checked here: `_site/assets/data/search-index.json`, one
 * object per entry with fields `title`, `short`, `num`, `url`, `series`,
 * `blurb` — `url` is the `_data` permalink run through `relative_url`.
 *
 * SCOPE (mirrors #177 exactly). Every entry in `_data/series/*.yml`
 * `parts:` plus every `appendix:` entry — 267 + 14 = 281 at HEAD 73127bd.
 * Series hubs (`hub:`) are excluded: a hub is a landing page, not a topic,
 * and the template never emits it. The `guide_kit_demo` part IS included —
 * it lives in `_data` like any other part; the index does not editorialise.
 * Only series listed in `_data/sections.yml` are in scope, matching the
 * template's `site.data.sections` iteration; an unlisted `_data/series/*.yml`
 * file would not be emitted by the template and is not demanded here.
 *
 * COMPARISON. Index `url` values, stripped of the `/interactive-courses`
 * baseurl prefix (`_config.yml`), are compared against YAML `permalink`
 * values. Both sides are normalised by stripping trailing slashes (and
 * ensuring a single leading slash), so `/foo/bar`, `/foo/bar/` and
 * `foo/bar/` compare equal — a missing trailing slash is formatting, not
 * drift. Set equality is required both ways: every `_data` permalink must
 * appear in the index, and every index url must appear in `_data`.
 * Duplicate urls in the index, a non-array/invalid-JSON index, a missing
 * or empty `url`/`title` field on any entry, and a missing `_site` index
 * all fail closed (exit 1). Title presence is checked because search
 * renders it directly; title *content* is not compared (out of scope).
 *
 * YAML PARSING (no dependencies). No JS check in this repo parses `_data`
 * (the Ruby linter uses `YAML.safe_load` in `scripts/lint-content.rb`);
 * this script follows the repo's no-npm rule instead. It scans each series
 * file line by line, tracking the current top-level section: only
 * `permalink:` lines directly under `parts:` or `appendix:` count. That
 * excludes the `hub:` line (top level, never a `permalink:` key), comment
 * lines mentioning `permalink` (e.g. "# ... parts[].permalink ..."), and
 * any nested `acts:`/`legacy:` values. Values may be bare, single- or
 * double-quoted; both quote styles are unquoted (with `\"`/`\\` unescaping
 * for double quotes, `''` for single quotes). A `permalink:` line inside
 * parts/appendix that yields an empty value after unquoting is a failure,
 * never a silent skip (fail closed, mirroring check-quiz-correct.js).
 *
 * Usage: node scripts/check-search-index.js [site-dir]
 *   [site-dir] defaults to `_site` (the built site; must contain
 *   `assets/data/search-index.json`). The `_data` tree is always read from
 *   the repo this script lives in, so pointing at a scratch `_site` copy
 *   exercises the stale-index case without touching real content.
 *
 * Exit 0 when the built index url set equals the `_data` permalink set
 * (parts + appendix, hubs excluded) with no duplicates and every entry
 * carrying `url` + `title`; exit 1 otherwise, naming each offending path.
 * Fails closed (exit 1) when the built index is missing — build first.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const REPO_ROOT = path.join(__dirname, "..");
const BASEURL = "/interactive-courses"; // _config.yml `baseurl:`
const siteDir = path.resolve(process.argv[2] || "_site");
const indexPath = path.join(siteDir, "assets", "data", "search-index.json");

const failures = [];
function fail(msg) {
  failures.push(msg);
}

// --- built index ------------------------------------------------------------

function normaliseUrl(u) {
  let s = String(u).trim();
  if (s.startsWith(BASEURL + "/")) s = s.slice(BASEURL.length);
  else if (s === BASEURL) s = "/";
  // Drop any query/fragment — a permalink never carries one, but a stray
  // `?x=1` on an index url should normalise, not silently mismatch.
  s = s.split(/[?#]/)[0];
  s = s.replace(/\/+$/, "");
  if (s === "") s = "/";
  if (!s.startsWith("/")) s = "/" + s;
  return s;
}

let rawIndex = null;
if (!fs.existsSync(indexPath)) {
  console.error(
    "FAIL: built search index not found: " + path.relative(REPO_ROOT, indexPath) +
      " — build the site first (bundle exec jekyll build --safe --trace)"
  );
  process.exit(1);
}
try {
  rawIndex = fs.readFileSync(indexPath, "utf8");
} catch (e) {
  console.error("FAIL: cannot read built search index " + indexPath + ": " + e.message);
  process.exit(1);
}

let entries = null;
try {
  entries = JSON.parse(rawIndex);
} catch (e) {
  console.error("FAIL: built search index is not valid JSON: " + e.message);
  process.exit(1);
}
if (!Array.isArray(entries)) {
  console.error("FAIL: built search index root is not an array");
  process.exit(1);
}

// --- _data permalink set (parts + appendix, hubs excluded) ------------------
// Line-scan per series file, mirroring lint-content.rb's scope (SERIES +
// SERIES_APPENDIX) without a YAML dependency. Only top-level `parts:` /
// `appendix:` sections count; the `hub:` key and comment lines never do.

function unquoteYamlScalar(v) {
  const t = v.trim();
  if (t.length >= 2 && t[0] === '"' && t[t.length - 1] === '"') {
    return t.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  if (t.length >= 2 && t[0] === "'" && t[t.length - 1] === "'") {
    return t.slice(1, -1).replace(/''/g, "'");
  }
  // Bare scalar: strip a trailing ` # comment` if present (a permalink
  // never contains ` #`, so this cannot eat a real value).
  return t.replace(/\s+#.*$/, "").trim();
}

function seriesIdsFromSections() {
  const sectionsFile = path.join(REPO_ROOT, "_data", "sections.yml");
  const ids = [];
  if (!fs.existsSync(sectionsFile)) {
    fail("_data/sections.yml is missing — cannot determine in-scope series");
    return ids;
  }
  let inSeriesList = false;
  for (const line of fs.readFileSync(sectionsFile, "utf8").split(/\r?\n/)) {
    if (/^\s*#/.test(line) || /^\s*$/.test(line)) continue;
    // A new top-level `- id:` entry resets; `series:` opens the id list.
    if (/^-\s+id:/.test(line)) inSeriesList = false;
    else if (/^\s+series:\s*$/.test(line)) inSeriesList = true;
    else if (/^\s+[a-z_]+:/.test(line) && !/^\s+-\s/.test(line)) inSeriesList = false;
    if (inSeriesList) {
      const m = line.match(/^\s+-\s+([A-Za-z0-9_-]+)\s*$/);
      if (m) ids.push(m[1]);
    }
  }
  return ids;
}

function permalinksForSeries(seriesId) {
  const file = path.join(REPO_ROOT, "_data", "series", seriesId + ".yml");
  const rel = "_data/series/" + seriesId + ".yml";
  if (!fs.existsSync(file)) {
    fail(rel + ": listed in _data/sections.yml but file is missing");
    return [];
  }
  const found = [];
  let section = null; // "parts" | "appendix" | other top-level key | null
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("#")) continue;
    // Top-level key (no leading whitespace, `key:` at column 0) switches
    // the current section. `hub:`/`title:`/`acts:` therefore close any
    // parts/appendix span; a later `appendix:` reopens one.
    const top = line.match(/^([A-Za-z_][A-Za-z0-9_-]*):(\s|$)/);
    if (top) {
      section = top[1];
      continue;
    }
    if (section !== "parts" && section !== "appendix") continue;
    const m = line.match(/^\s+permalink:\s*(.*)$/);
    if (m) {
      const value = unquoteYamlScalar(m[1]);
      if (!value) {
        fail(rel + ":" + (i + 1) + ": empty `permalink:` value under `" + section + ":");
        continue;
      }
      found.push({ value, line: i + 1 });
    }
  }
  return found;
}

const dataPermalinks = new Map(); // normalised -> "<file>:<line>"
for (const sid of seriesIdsFromSections()) {
  for (const p of permalinksForSeries(sid)) {
    const key = normaliseUrl(p.value);
    if (dataPermalinks.has(key)) {
      fail(
        "duplicate permalink in _data: " + key + " at _data/series/" + sid +
          ".yml:" + p.line + " (also " + dataPermalinks.get(key) + ")"
      );
    } else {
      dataPermalinks.set(key, "_data/series/" + sid + ".yml:" + p.line);
    }
  }
}

// --- compare ----------------------------------------------------------------

const indexUrls = new Map(); // normalised -> entry index (first occurrence)
entries.forEach((entry, idx) => {
  const where = "entry " + idx + (entry && entry.url ? " (" + entry.url + ")" : "");
  if (!entry || typeof entry !== "object") {
    fail("built index " + where + ": not an object");
    return;
  }
  if (typeof entry.url !== "string" || entry.url.trim() === "") {
    fail("built index " + where + ": missing or empty `url` field");
    return;
  }
  if (typeof entry.title !== "string" || entry.title.trim() === "") {
    fail("built index " + where + ": missing or empty `title` field");
  }
  const key = normaliseUrl(entry.url);
  if (indexUrls.has(key)) {
    fail("duplicate url in built index: " + entry.url + " (entries " + indexUrls.get(key) + " and " + idx + ")");
  } else {
    indexUrls.set(key, idx);
  }
});

for (const [key, src] of dataPermalinks) {
  if (!indexUrls.has(key)) {
    fail("missing from built index: " + key + " (_data " + src + ") — rebuild: bundle exec jekyll build --safe --trace");
  }
}
for (const [key, idx] of indexUrls) {
  if (!dataPermalinks.has(key)) {
    fail("stale url in built index (not in _data): " + key + " (entry " + idx + ") — rebuild: bundle exec jekyll build --safe --trace");
  }
}

// --- report -----------------------------------------------------------------

if (failures.length) {
  console.error("FAIL: search-index freshness — " + failures.length + " problem(s):");
  for (const f of failures) console.error("  - " + f);
  process.exit(1);
}

console.log(
  "PASS: built search index matches _data permalink set (" +
    indexUrls.size + " entries: " + dataPermalinks.size +
    " _data permalinks, parts+appendix, hubs excluded)"
);
process.exit(0);
