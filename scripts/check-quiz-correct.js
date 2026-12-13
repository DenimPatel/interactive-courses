#!/usr/bin/env node
/*
 * Every `choice` quiz question must have exactly one correct option.
 *
 * Why this needs a guard rather than a review convention.
 * `assets/js/guide-quiz.js` scores a choice question in `scoreChoice` by
 * scanning its options for one carrying `correct: true`:
 *
 *     var correctIndex = -1;
 *     question.options.forEach(function (o, i) { if (o.correct) correctIndex = i; });
 *     return { correct: selectedIndex === correctIndex, correctIndex: correctIndex };
 *
 * If no option carries it, `correctIndex` stays -1, so no answer can ever be
 * right, and the reveal path (`guide-quiz.js` `reveal`) highlights nothing
 * while still telling the reader "Not quite — the correct answer is
 * highlighted above." The page looks plausible, the question looks authored,
 * and nothing in a diff or a skim flags it: the missing field is the absence
 * of a word on one option line among four. That class shipped in 25 choice
 * questions across 8 ai parts (building-with-llms Parts 1-4 and
 * agents-in-action Parts 10, 11, 12, 19); this check exists so the class
 * cannot come back silently. It is red on that tree by design: it goes green
 * only when those questions each gain exactly one `correct: true` (issues
 * #35/#36), and two correct options are a failure too, not just zero.
 *
 * What is checked: every `QUIZ_QUESTIONS` array authored in an `ai/`,
 * `vision/` or `math/` page. The array literal is extracted by bracket
 * matching (string- and comment-aware, so brackets inside prompt text do not
 * end it early) and evaluated as the data it is; a file whose quiz array
 * cannot be extracted or evaluated is reported, never silently passed.
 * Kind is asserted fail-closed, mirroring the runtime: `guide-quiz.js`
 * renders with `q.kind === 'numeric' ? numeric : choice`, so a question
 * whose `kind` is missing or mistyped still renders and scores as choice —
 * it must not slip past this guard as "not a choice question". Every
 * question must therefore declare `kind: 'choice'` or `kind: 'numeric'`
 * exactly; anything else (missing, typo, wrong case) is a failure naming
 * file:line and question id. `numeric` questions carry an `answer` and
 * tolerance instead of options and are untouched beyond the kind assertion.
 *
 * Usage: node scripts/check-quiz-correct.js [root|file]
 *   With no argument, scans the ai/, vision/ and math/ trees of the repo
 *   this script lives in. The optional argument points the same check at
 *   another tree (or a single page file), which is how the green case is
 *   exercised on a scratch copy without touching the real content.
 *
 * Exit 0 when every question declares kind 'choice' or 'numeric' and every
 * choice question has exactly one correct option; exit 1 otherwise, listing
 * file:line and question id for each offence.
 *
 * Advisory plug-in-numeric counter (#225, warn-only, never fails).
 * Criterion: a numeric prompt is counted "plug-in-only" when it names no
 * demo state. Heuristic: the prompt (lowercased) contains none of the
 * demo-state markers demo, slider, preset, default, readout, currently,
 * shown, chart. Markers were chosen from a full scan of the 368 evaluated
 * numeric prompts tree-wide: demo-tied prompts cluster on series with
 * demo-anchored quizzes (linear-algebra, calculus-in-motion), while
 * probability-in-action and statistics prompts are overwhelmingly
 * marker-free (textbook plug-ins). Limits: a demo-tied prompt phrased
 * without a marker word ("the sweep at n=4 …") is a false positive; a
 * marker appearing incidentally ("the default distribution" of a
 * textbook quantity) is a false negative. Only numeric-kind questions are
 * counted — conceptual prompts are overwhelmingly choice-kind and are
 * excluded naturally. Counts are per series directory
 * (<section>/<series>/), where the series is the first two path
 * components of the file relative to the scan root. This section never
 * affects the exit code; it rides along on the existing check-all step.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const REPO_ROOT = path.join(__dirname, "..");
const SECTIONS = ["ai", "vision", "math"];
const SKIP_DIRS = new Set([".git", "_site", ".kilo", "vendor", "node_modules", ".worktrees"]);

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(p, out);
    } else if (entry.name.endsWith(".html") || entry.name.endsWith(".md")) {
      out.push(p);
    }
  }
  return out;
}

// Resolve what to scan. Default: the three guide trees of this repo.
// An explicit directory that has ai/vision/math subtrees is scanned the
// same way; any other directory (a fixture tree) is walked as-is, and a
// single file is checked on its own.
function resolveScan() {
  const arg = process.argv[2];
  if (!arg) {
    const files = [];
    for (const s of SECTIONS) {
      const d = path.join(REPO_ROOT, s);
      if (fs.existsSync(d)) walk(d, files);
    }
    return { root: REPO_ROOT, files };
  }
  const target = path.resolve(arg);
  if (!fs.existsSync(target)) {
    console.error("FAIL: " + target + " does not exist");
    process.exit(1);
  }
  if (!fs.statSync(target).isDirectory()) {
    return { root: path.dirname(target), files: [target] };
  }
  const sectionDirs = SECTIONS.filter((s) => fs.existsSync(path.join(target, s)));
  const files = [];
  if (sectionDirs.length) {
    for (const s of sectionDirs) walk(path.join(target, s), files);
  } else {
    walk(target, files);
  }
  return { root: target, files };
}

// Extract the array literal starting at `start` (which must be "[") by
// bracket matching, honouring strings, escapes and comments so that a "]"
// inside prompt text or a comment cannot end the array early.
function extractArray(src, start) {
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = start; i < src.length; i += 1) {
    const c = src[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      i = nl === -1 ? src.length : nl;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 1;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") { quote = c; continue; }
    if (c === "[") depth += 1;
    else if (c === "]") {
      depth -= 1;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  return null;
}

function lineAt(src, index) {
  let line = 1;
  for (let i = 0; i < index && i < src.length; i += 1) {
    if (src[i] === "\n") line += 1;
  }
  return line;
}

// Best-effort source line for a question: the line its quoted id appears on
// inside this array, falling back to the array's own line.
function questionLine(src, arrayStart, id) {
  if (typeof id === "string" && id) {
    for (const q of ["'", '"', "`"]) {
      const at = src.indexOf(q + id + q, arrayStart);
      if (at !== -1) return lineAt(src, at);
    }
  }
  return lineAt(src, arrayStart);
}

const { root, files } = resolveScan();
files.sort();

const violations = [];
const kindViolations = [];
const parseErrors = [];
let quizFiles = 0;
let choiceChecked = 0;
let numericChecked = 0;

// Advisory (#225): per-series plug-in-numeric counts. A numeric prompt is
// "plug-in-only" when it contains none of the demo-state markers below.
const DEMO_MARKERS = ["demo", "slider", "preset", "default", "readout", "currently", "shown", "chart"];
const pluginBySeries = new Map(); // series -> { numeric, plugin }
function seriesOf(display) {
  const parts = display.split(/[\\/]/).filter(Boolean);
  return parts.length >= 2 ? parts[0] + "/" + parts[1] : parts[0] || "(root)";
}
function countNumeric(display, prompt) {
  const series = seriesOf(display);
  let entry = pluginBySeries.get(series);
  if (!entry) { entry = { numeric: 0, plugin: 0 }; pluginBySeries.set(series, entry); }
  entry.numeric += 1;
  const text = String(prompt == null ? "" : prompt).toLowerCase();
  if (!DEMO_MARKERS.some((m) => text.includes(m))) entry.plugin += 1;
}

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  const display = path.relative(root, file);
  const assignRe = /QUIZ_QUESTIONS\s*=\s*/g;
  let m;
  while ((m = assignRe.exec(src)) !== null) {
    const start = m.index + m[0].length;
    if (src[start] !== "[") {
      parseErrors.push({ file: display, line: lineAt(src, m.index), message: "QUIZ_QUESTIONS is not an array literal" });
      continue;
    }
    const literal = extractArray(src, start);
    if (literal === null) {
      parseErrors.push({ file: display, line: lineAt(src, m.index), message: "unterminated QUIZ_QUESTIONS array" });
      continue;
    }
    let questions;
    try {
      questions = new Function("return (" + literal + ");")();
    } catch (err) {
      parseErrors.push({ file: display, line: lineAt(src, m.index), message: "could not evaluate QUIZ_QUESTIONS: " + err.message });
      continue;
    }
    if (!Array.isArray(questions)) {
      parseErrors.push({ file: display, line: lineAt(src, m.index), message: "QUIZ_QUESTIONS did not evaluate to an array" });
      continue;
    }
    quizFiles += 1;
    questions.forEach((q, idx) => {
      if (!q || typeof q !== "object") {
        parseErrors.push({ file: display, line: lineAt(src, start), message: "question #" + (idx + 1) + " is not an object" });
        return;
      }
      // Fail closed on kind, mirroring the runtime dispatch in
      // guide-quiz.js (`q.kind === 'numeric' ? numeric : choice`): a
      // missing or mistyped kind renders as choice there, so it can never
      // be waved through here as "not a choice question".
      if (q.kind !== "choice" && q.kind !== "numeric") {
        kindViolations.push({
          file: display,
          line: questionLine(src, start, q.id),
          id: typeof q.id === "string" && q.id ? q.id : "<missing id>",
          kind: typeof q.kind === "string" && q.kind ? q.kind : "<missing>"
        });
        return;
      }
      if (q.kind === "numeric") { numericChecked += 1; countNumeric(display, q.prompt); return; }
      choiceChecked += 1;
      const options = Array.isArray(q.options) ? q.options : [];
      // Truthiness mirrors scoreChoice in guide-quiz.js, which is what
      // decides correctness at runtime; in authored pages it is `true`.
      const correct = options.filter((o) => !!(o && o.correct)).length;
      if (correct !== 1) {
        violations.push({
          file: display,
          line: questionLine(src, start, q.id),
          id: typeof q.id === "string" && q.id ? q.id : "<missing id>",
          correct,
          options: options.length
        });
      }
    });
  }
}

if (violations.length || kindViolations.length || parseErrors.length) {
  if (violations.length) {
    console.log(
      "FAIL: " + violations.length + " choice question(s) without exactly one correct option" +
      " (" + choiceChecked + " choice questions checked across " + quizFiles + " file(s) with QUIZ_QUESTIONS)\n"
    );
    for (const v of violations) {
      console.log(
        "  " + v.file + ":" + v.line + "  " + v.id +
        " — " + v.correct + " correct option(s) of " + v.options
      );
    }
  }
  if (kindViolations.length) {
    console.log(
      (violations.length ? "\n" : "") +
      "FAIL: " + kindViolations.length + " question(s) with missing/unknown kind" +
      " (must be exactly 'choice' or 'numeric' — guide-quiz.js renders any non-numeric question as choice):\n"
    );
    for (const v of kindViolations) {
      console.log(
        "  " + v.file + ":" + v.line + "  " + v.id +
        " — kind: '" + v.kind + "'"
      );
    }
  }
  if (parseErrors.length) {
    console.log(
      "\nFAIL: " + parseErrors.length + " QUIZ_QUESTIONS array(s) could not be checked:\n"
    );
    for (const p of parseErrors) {
      console.log("  " + p.file + ":" + p.line + "  " + p.message);
    }
    console.log("\nThese are failures, not skips: an unscanned quiz cannot be assumed correct.");
  }
  process.exit(1);
}

console.log(
  "PASS: every choice question has exactly one correct option and every kind is 'choice' or 'numeric'" +
  " (" + choiceChecked + " choice, " + numericChecked + " numeric across " + quizFiles + " file(s) with QUIZ_QUESTIONS)"
);

function printAdvisory() {
  let totalNumeric = 0;
  let totalPlugin = 0;
  const rows = Array.from(pluginBySeries.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  for (const [, e] of rows) { totalNumeric += e.numeric; totalPlugin += e.plugin; }
  console.log("\nADVISORY (#225, warn-only, never fails): plug-in-only numeric questions by series");
  console.log("  heuristic: numeric prompt contains none of demo-state markers [" + DEMO_MARKERS.join(", ") + "]");
  for (const [series, e] of rows) {
    console.log("  " + series + "  plug-in " + e.plugin + "/" + e.numeric + " numeric");
  }
  console.log("  TOTAL  plug-in " + totalPlugin + "/" + totalNumeric + " numeric");
}
printAdvisory();
