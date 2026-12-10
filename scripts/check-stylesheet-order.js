#!/usr/bin/env node
/*
 * One canonical stylesheet order, enforced — on direct links AND on the
 * effective order of include-composed heads (#9).
 *
 *   theme.css -> styles.css -> guide.css -> llm-guide.css -> lie-guide.css -> chrome.css
 *
 * The expected order for a head is that canonical sequence restricted to the
 * sheets the head actually loads: theme.css first if present, chrome.css
 * last if present, and the middle sheets in canonical order between them.
 *
 * WHY THIS ORDER, since all three positions are defensible on their own:
 *
 *   theme.css FIRST. It is the token layer: it declares `@font-face`, the
 *   `:root` custom properties, and a handful of utilities. It declares no
 *   component rules, so nothing in it competes with a component rule in
 *   styles.css — the cascade order between them is therefore irrelevant to
 *   whether the page looks right, and putting it first is the only position
 *   that lets a LATER sheet override a token. A page's own inline <style> and
 *   any future stylesheet can retune a value only if the value was declared
 *   before them. Declaring it last would make every token a floor.
 *
 *   chrome.css LAST. It is the only sheet that draws the navigation, the
 *   settings dialog and the mobile drawer, and it has to beat the general
 *   `.nav-*` rules in styles.css, which are written to stand alone on a page
 *   that loads no chrome at all. Equal-specificity last-wins is exactly the
 *   mechanism those two files need, and it is the only one that does not
 *   require either to be littered with !important.
 *
 *   The middles are peer component sheets with disjoint selector sets, so
 *   their relative order rarely bites — but one canonical sequence is still
 *   enforced (CLAUDE.md, "Assets") so a composed head has a single target
 *   order for its include slot to land in, and --fix has a single order to
 *   rebuild toward.
 *
 * Idempotent. Also normalises the 28 hand-written-head pages that
 * inject-theme-head.js wrote, which it originally emitted in the wrong order.
 *
 * Usage: node scripts/check-stylesheet-order.js [--fix]
 *
 * Without --fix: prints OUT OF ORDER and exits 1 listing every problem
 * file with its effective order; prints PASS and exits 0 when every scanned
 * head is in order. A scanned head is every file whose effective order has
 * any managed sheet; enforced then are theme-first (if present),
 * chrome-last (if present) and canonical middle order — so a head loading
 * only middle sheets is still checked for its middles.
 *
 * With --fix: rewrites ONLY direct-link order inside a single source file
 * (contiguous blocks, as rebuilt below). Two kinds of file cannot be
 * repaired that way and are left unwritten, reported as cannot-repair,
 * with a non-zero exit (#63, #9):
 *
 *   - files whose direct managed links are non-contiguous, and
 *   - composed-head files, whose order is decided by where a page puts its
 *     {% include guide-head.html %} / {% include llm-head.html %} slot among
 *     its own links. Moving the slot is a page edit, not a link reorder
 *     inside one file, so --fix reports it and exits non-zero.
 *
 * Composition: {% include X %} tokens are expanded in document order to the
 * include file's own stylesheet links (recursively through _includes/,
 * cycle-guarded), spliced into the page's token stream at the include's
 * position. Conditionals inside an include are expanded unconditionally:
 * guide-head.html's katex/plotly params gate only CDN assets (never a
 * managed /assets/css/ sheet) and llm-head.html is unconditional, so
 * expansion is exact for the managed sheets today. The include files
 * themselves are also scanned as ordinary direct files.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const FIX = process.argv.includes("--fix");

// Paths as they appear in the href, i.e. WITH the leading /assets/. Matching
// these against a bare "css/theme.css" silently skips every file, which is a
// false PASS rather than a failure — the worst kind of bug for a guard.
const THEME = "/assets/css/theme.css";
const CHROME = "/assets/css/chrome.css";
// Everything between the two ends, in canonical order (CLAUDE.md "Assets").
const MIDDLE = [
  "/assets/css/styles.css",
  "/assets/css/guide.css",
  "/assets/css/llm-guide.css",
  "/assets/css/lie-guide.css"
];
const CANONICAL = [THEME, ...MIDDLE, CHROME];
const RANK = new Map(CANONICAL.map((n, i) => [n, i]));

const LINK_RE = /^[ \t]*<link rel="stylesheet" href="\{\{ '(\/assets\/css\/[^"']+)' \| relative_url \}\}"[^>]*>[ \t]*\r?\n/gm;
// One token stream over a source: a managed-sheet link, or an include tag.
const TOKEN_RE = /<link rel="stylesheet" href="\{\{ '(\/assets\/css\/[^"']+)' \| relative_url \}\}"[^>]*>|\{%-?\s*include\s+["']?([A-Za-z0-9_\-\.\/]+)["']?[^%]*?%\}/g;

function findFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) findFiles(p, out);
    else if (entry.name.endsWith(".html") || entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

// Effective stylesheet names for a source string: its own /assets/css/ links
// in document order, with each {% include %} spliced in at its position by
// recursively expanding the include file under _includes/. `fromInclude`
// records whether any included file contributed at least one link (that is
// what makes the head "composed" for --fix purposes). `stack` holds the
// resolved include paths on the current expansion chain so a cycle cannot
// recurse forever; includes that cannot be read contribute nothing.
const includeCache = new Map();
function effectiveLinks(src, stack) {
  const names = [];
  let fromInclude = false;
  for (const m of src.matchAll(TOKEN_RE)) {
    if (m[1] !== undefined) {
      names.push(m[1]);
      continue;
    }
    const incPath = path.join("_includes", m[2]);
    const resolved = path.resolve(incPath);
    if (stack.has(resolved)) continue;
    let incSrc = includeCache.get(resolved);
    if (incSrc === undefined) {
      if (!fs.existsSync(incPath)) continue;
      incSrc = fs.readFileSync(incPath, "utf8");
      includeCache.set(resolved, incSrc);
    }
    const sub = effectiveLinks(incSrc, new Set([...stack, resolved]));
    if (sub.names.length) fromInclude = true;
    names.push(...sub.names);
  }
  return { names, fromInclude };
}

// Why an effective order violates, or null when it is in canonical order.
function orderViolation(names) {
  const reasons = [];
  if (names.includes(THEME) && names[0] !== THEME) reasons.push("theme.css is not first");
  if (names.includes(CHROME) && names[names.length - 1] !== CHROME) reasons.push("chrome.css is not last");
  let prev = -1;
  for (const n of names) {
    if (!RANK.has(n)) continue;
    if (RANK.get(n) <= prev) {
      reasons.push("managed sheets are not in canonical order (or a sheet is duplicated)");
      break;
    }
    prev = RANK.get(n);
  }
  return reasons.length ? reasons : null;
}

// The canonical sequence for a set of names: theme first, middles in
// canonical order, chrome last, duplicates dropped, any other local sheet
// kept (after the managed middles, in original relative order).
function desiredOrder(names) {
  const ordered = [];
  const seen = new Set();
  const push = (n) => {
    if (!seen.has(n)) {
      seen.add(n);
      ordered.push(n);
    }
  };
  if (names.includes(THEME)) push(THEME);
  const middles = names
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => n !== THEME && n !== CHROME)
    .sort((a, b) => {
      const ra = RANK.has(a.n) ? RANK.get(a.n) : CANONICAL.length;
      const rb = RANK.has(b.n) ? RANK.get(b.n) : CANONICAL.length;
      return ra - rb || a.i - b.i;
    });
  for (const { n } of middles) push(n);
  if (names.includes(CHROME)) push(CHROME);
  return ordered;
}

const files = [];
for (const dir of ["ai", "vision", "math", "_includes", "_layouts"]) {
  if (fs.existsSync(dir)) findFiles(dir, files);
}
files.push("404.html");

const problems = [];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, "utf8");

  const effective = effectiveLinks(src, new Set([path.resolve(file)]));
  const names = effective.names;
  // Gate on the EFFECTIVE order: a head with no managed sheet at all has
  // nothing to enforce; any other head is checked in full (ends + middles).
  if (!names.length) continue;
  if (!orderViolation(names)) continue;

  // Direct-link analysis (the only part --fix may rewrite). Rebuild as:
  // everything before the first managed link, then the whole ordered block,
  // then everything after the last one. That is only sound if the managed
  // links are contiguous, so contiguity is checked rather than assumed — a
  // page with a non-managed local sheet wedged between two managed ones is
  // reported, not silently collapsed.
  //
  // Contiguity is the whitespace BETWEEN consecutive matches. Measuring the
  // span from the end of the first match to the start of the last instead
  // would include the middle matches themselves, and then flag every
  // already-correct file — a check that fails when nothing is wrong trains
  // you to ignore it.
  const matches = [...src.matchAll(LINK_RE)];
  let contiguous = matches.length > 0;
  for (let i = 1; i < matches.length; i += 1) {
    const sep = src.slice(matches[i - 1].index + matches[i - 1][0].length, matches[i].index);
    if (sep.trim() !== "") { contiguous = false; break; }
  }

  const directNames = matches.map((m) => m[1]);
  const ordered = desiredOrder(directNames.length ? directNames : names);
  const problem = {
    file,
    actual: names.join(" > "),
    expected: desiredOrder(names).join(" > "),
    composed: effective.fromInclude,
    contiguous,
    reason: effective.fromInclude
      ? "composed head: order depends on the include slot position; --fix cannot repair it"
      : "non-contiguous direct links; --fix cannot repair it"
  };
  problems.push(problem);

  if (FIX && !problem.composed && contiguous && matches.length > 0) {
    const block = ordered
      .map((n) => '<link rel="stylesheet" href="{{ \'' + n + '\' | relative_url }}">\n')
      .join("");
    const first = matches[0];
    const last = matches[matches.length - 1];
    const out = src.slice(0, first.index) + block + src.slice(last.index + last[0].length);
    const norm = (s) => s.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n");
    if (norm(out) !== norm(src)) fs.writeFileSync(file, norm(out));
    problem.repaired = true;
  }
}

if (FIX) {
  const repaired = problems.filter((p) => p.repaired);
  const cannotRepair = problems.filter((p) => !p.repaired);
  console.log("Reordered " + repaired.length + " file(s).");
  for (const p of repaired) console.log("  " + p.file + "\n    " + p.expected);
  if (cannotRepair.length) {
    console.log("CANNOT REPAIR " + cannotRepair.length + " file(s) (left unwritten):");
    for (const p of cannotRepair) {
      console.log("  " + p.file + "  [" + p.reason + "]");
      console.log("    actual:   " + p.actual);
      console.log("    expected: " + p.expected);
    }
    process.exit(1);
  }
} else if (problems.length) {
  console.log("OUT OF ORDER in " + problems.length + " file(s):");
  for (const p of problems) {
    console.log("  " + p.file + (p.composed ? "  [composed via include]" : ""));
    console.log("    actual:   " + p.actual);
    console.log("    expected: " + p.expected);
  }
  process.exit(1);
} else {
  console.log("PASS: every page loads theme.css first and chrome.css last");
}
