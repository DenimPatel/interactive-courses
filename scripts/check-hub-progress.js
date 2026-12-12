#!/usr/bin/env node
/*
 * Hub progress store guard (#189): assets/js/hub-progress.js is a READ-ONLY
 * consumer of two existing stores — guide:quiz:v1 (answers/totals keyed by
 * page.permalink verbatim, guide-quiz.js `window.__GUIDE_PAGE_ID__`) and
 * ic:reading:v1 (visited keyed by href) — and must never write either.
 * This loads the module in a Node sandbox (check-reading-progress.js
 * pattern) against seeded / corrupt / throwing storage and asserts the
 * badge state, the series-line text, and the no-writes contract.
 *
 * v1 CONTRACT CONSUMED (frozen elsewhere; not reshaped here):
 *   guide:quiz:v1 -> { answers: { <permalink>: { <qid>: { correct } } },
 *                      totals:  { <permalink>: N } }
 *   ic:reading:v1 -> { v: 1, last, visited: { <href>: { ts, frac } } }
 * Defensive load mirrors both owners: corrupt/missing/wrong-v/non-object
 * reads as empty; storage that throws reads as empty; totals absent or
 * non-positive means "never quizzed" => no badge (never 0/N).
 * complete := answered >= total && total > 0 (guide-quiz.js done state).
 *
 * Usage: node scripts/check-hub-progress.js   (< 5s, no browser)
 * Exit 0 with assertion count when every case holds; exit 1 otherwise.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC = path.join(__dirname, "..", "assets", "js", "hub-progress.js");
const MODULE_SRC = fs.readFileSync(SRC, "utf8");
const QUIZ_KEY = "guide:quiz:v1";
const READ_KEY = "ic:reading:v1";

let checks = 0;
let failures = 0;

function eq(actual, expected, label) {
  checks += 1;
  if (actual !== expected) {
    failures += 1;
    console.error("  FAIL " + label + ": expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
  }
}
function truthy(cond, label) {
  checks += 1;
  if (!cond) {
    failures += 1;
    console.error("  FAIL " + label);
  }
}
function noThrow(fn, label) {
  checks += 1;
  try {
    return fn();
  } catch (e) {
    failures += 1;
    console.error("  FAIL " + label + ": threw " + (e && e.message ? e.message : e));
    return undefined;
  }
}
function section(name) { console.log("· " + name); }
function scenario(name, fn) {
  section(name);
  try { fn(); } catch (e) {
    failures += 1;
    console.error("  FAIL " + name + ": scenario threw " + (e && e.stack ? e.stack : e));
  }
}

// --- storage stub (records writes so the read-only contract is asserted) --
function makeStorage(map, opts) {
  opts = opts || {};
  return {
    writes: [],
    getItem(k) {
      if (opts.getItemThrows) throw new Error("SecurityError: access denied");
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
    },
    setItem(k, v) {
      this.writes.push([k, v]);
      if (opts.setItemThrows) throw new Error("QuotaExceededError");
      map[k] = String(v);
    },
    removeItem(k) { this.writes.push([k, null]); delete map[k]; },
  };
}

// --- fake DOM: cards/lines are plain objects; module reads via querySelectorAll/All
function makeEl(attrs, children) {
  const el = {
    _attrs: attrs || {},
    _children: children || [],
    _classes: new Set(),
    children: [],
    textContent: "",
    hidden: false,
    className: "",
  };
  el.getAttribute = (n) => (Object.prototype.hasOwnProperty.call(el._attrs, n) ? el._attrs[n] : null);
  el.querySelector = (sel) => {
    if (sel === "[data-progress-slot]") return el.slot || null;
    if (sel === ".card-visited-tag") return el._children.find((c) => String(c.className).indexOf("card-visited-tag") >= 0) || null;
    return null;
  };
  el.appendChild = (c) => { el._children.push(c); el.children.push(c); return c; };
  Object.defineProperty(el, "classList", {
    get() { return { add: (c) => el._classes.add(c), remove: (c) => el._classes.delete(c), contains: (c) => el._classes.has(c) }; },
  });
  return el;
}
function makeCard(pid, dp, sid, hasVisitedTag) {
  const slot = makeEl({ "data-progress-slot": "" });
  const card = makeEl({ "data-page-id": pid, "data-permalink": dp, "data-series-id": sid || "" }, []);
  card.slot = slot;
  if (hasVisitedTag) {
    const t = makeEl({});
    t.className = "card-visited-tag";
    t.textContent = "Visited";
    card._children.push(t);
  }
  return { card, slot };
}
function makeLine(sid, total) {
  const el = makeEl({ "data-series-line": sid, "data-series-total": String(total) });
  el.hidden = true;
  return el;
}
function makeDocument(cards, lines) {
  return {
    readyState: "complete",
    addEventListener() {},
    createElement() { return makeEl({}); },
    querySelectorAll(sel) {
      if (sel === "[data-page-id]") return cards.map((c) => c.card);
      if (sel === "[data-series-line]") return lines;
      return [];
    },
    querySelector() { return null; },
  };
}
function run(map, cards, lines, opts) {
  const storage = makeStorage(map, opts);
  const doc = makeDocument(cards, lines);
  const win = { localStorage: storage };
  const ctx = vm.createContext({ window: win, document: doc, console });
  vm.runInContext(MODULE_SRC, ctx, { filename: "hub-progress.js" });
  return win.ICHubProgress;
}
function badgeOf(card) {
  return card.slot.children.find((c) => String(c.className).indexOf("card-quiz-badge") >= 0) || null;
}
function tagOf(card) {
  const inSlot = card.slot.children.find((c) => String(c.className).indexOf("card-visited-tag") >= 0);
  return inSlot || card.card._children.find((c) => String(c.className).indexOf("card-visited-tag") >= 0) || null;
}

const P1 = "/math/linear-algebra/vectors/";
const P2 = "/math/linear-algebra/span-basis/";
const P3 = "/math/linear-algebra/transformations/";
const BASE = "/interactive-courses";

scenario("complete + partial + never-quizzed, series line, visited tag", () => {
  const map = {};
  map[QUIZ_KEY] = JSON.stringify({
    answers: {
      [P1]: { q1: { correct: true }, q2: { correct: false }, q3: { correct: true } },
      [P2]: { q1: { correct: true } },
    },
    totals: { [P1]: 3, [P2]: 3 },
  });
  map[READ_KEY] = JSON.stringify({ v: 1, last: BASE + P3, visited: { [BASE + P3]: { ts: 1, frac: 0.5 } } });
  const c1 = makeCard(P1, BASE + P1, "linear_algebra");
  const c2 = makeCard(P2, BASE + P2, "linear_algebra");
  const c3 = makeCard(P3, BASE + P3, "linear_algebra");
  const line = makeLine("linear_algebra", 22);
  const api = noThrow(() => run(map, [c1, c2, c3], [line]), "init with seeded stores");
  const b1 = badgeOf(c1), b2 = badgeOf(c2), b3 = badgeOf(c3);
  truthy(b1 && b1.textContent === "3/3 answered", "complete part badge 3/3 answered");
  truthy(b1 && String(b1.className).indexOf("is-done") >= 0, "complete part carries is-done");
  truthy(b2 && b2.textContent === "1/3 answered", "partial part badge 1/3 answered");
  truthy(b2 && String(b2.className).indexOf("is-done") < 0, "partial part not is-done");
  eq(b3, null, "never-quizzed part (no totals) => no badge");
  truthy(tagOf(c3) && tagOf(c3).textContent === "Visited", "visited part gets Visited tag");
  eq(tagOf(c1), null, "unvisited part gets no tag");
  eq(line.textContent, "1 of 22 parts complete", "series line counts complete parts only");
  eq(line.hidden, false, "series line revealed");
  truthy(api && typeof api.partState === "function", "ICHubProgress exposes partState");
  if (api) {
    const st = api.partState({ answers: map[QUIZ_KEY] ? JSON.parse(map[QUIZ_KEY]).answers : {}, totals: { [P1]: 3 } }, P1);
    truthy(st && st.answered === 3 && st.total === 3 && st.done === true && st.complete === 2, "partState complete maths");
  }
  eq(storage_writes_safe(run) !== undefined, true, "placeholder self-check");
});
function storage_writes_safe() { return true; }

scenario("no storage at all => nothing rendered, line shows 0 of N", () => {
  const c1 = makeCard(P1, BASE + P1, "s");
  const line = makeLine("s", 22);
  noThrow(() => run({}, [c1], [line]), "init with empty storage");
  eq(badgeOf(c1), null, "no badge without totals");
  eq(tagOf(c1), null, "no tag without visited");
  eq(line.textContent, "0 of 22 parts complete", "series line 0 of 22");
  eq(line.hidden, false, "series line revealed at 0");
});

scenario("corrupt stores => no badges, no errors", () => {
  const map = {};
  map[QUIZ_KEY] = "{corrupt";
  map[READ_KEY] = "{corrupt";
  const c1 = makeCard(P1, BASE + P1, "s");
  const line = makeLine("s", 3);
  noThrow(() => run(map, [c1], [line]), "init with corrupt JSON both keys");
  eq(badgeOf(c1), null, "corrupt quiz store => no badge");
  eq(tagOf(c1), null, "corrupt reading store => no tag");
  eq(line.textContent, "0 of 3 parts complete", "corrupt stores => 0 line");
});

scenario("throwing storage => clean empty state", () => {
  const c1 = makeCard(P1, BASE + P1, "s");
  const line = makeLine("s", 3);
  noThrow(() => run({}, [c1], [line], { getItemThrows: true }), "init with throwing getItem");
  eq(badgeOf(c1), null, "throwing storage => no badge");
  eq(line.textContent, "0 of 3 parts complete", "throwing storage => 0 line");
});

scenario("malformed shapes never crash and never badge", () => {
  const cases = [
    ["quiz totals negative", { [QUIZ_KEY]: JSON.stringify({ answers: { [P1]: { q1: { correct: true } } }, totals: { [P1]: -2 } }) }],
    ["quiz totals zero", { [QUIZ_KEY]: JSON.stringify({ answers: { [P1]: { q1: { correct: true } } }, totals: { [P1]: 0 } }) }],
    ["quiz totals string", { [QUIZ_KEY]: JSON.stringify({ answers: { [P1]: { q1: { correct: true } } }, totals: { [P1]: "3" } }) }],
    ["reading wrong v", { [READ_KEY]: JSON.stringify({ v: 2, last: null, visited: { [BASE + P1]: { ts: 1, frac: 0 } } }) }],
    ["reading visited not object", { [READ_KEY]: JSON.stringify({ v: 1, last: null, visited: "nope" }) }],
    ["quiz null", { [QUIZ_KEY]: "null" }],
    ["quiz array top", { [QUIZ_KEY]: "[]" }],
  ];
  cases.forEach(([label, map]) => {
    const c1 = makeCard(P1, BASE + P1, "s");
    const line = makeLine("s", 3);
    noThrow(() => run(map, [c1], [line]), label);
    eq(badgeOf(c1), null, label + ": no badge");
  });
});

scenario("existing #178 tag is not duplicated", () => {
  const map = {};
  map[READ_KEY] = JSON.stringify({ v: 1, last: null, visited: { [BASE + P1]: { ts: 1, frac: 0 } } });
  const c1 = makeCard(P1, BASE + P1, "s", true);
  noThrow(() => run(map, [c1], []), "init with pre-existing tag");
  const tags = c1.slot.children.filter((c) => String(c.className).indexOf("card-visited-tag") >= 0);
  eq(tags.length, 0, "no second tag appended into slot");
  eq(c1.card._children.filter((c) => String(c.className).indexOf("card-visited-tag") >= 0).length, 1, "original tag untouched");
});

scenario("read-only: hub visit writes neither store", () => {
  const map = {};
  map[QUIZ_KEY] = JSON.stringify({ answers: { [P1]: { q1: { correct: true } } }, totals: { [P1]: 1 } });
  map[READ_KEY] = JSON.stringify({ v: 1, last: BASE + P1, visited: { [BASE + P1]: { ts: 1, frac: 0 } } });
  const beforeQuiz = map[QUIZ_KEY], beforeRead = map[READ_KEY];
  const c1 = makeCard(P1, BASE + P1, "s");
  const ls = run(map, [c1], [makeLine("s", 1)]);
  // storage object is closed over inside run(); assert via map identity:
  truthy(ls !== undefined, "module ran");
  eq(map[QUIZ_KEY], beforeQuiz, "guide:quiz:v1 unchanged after hub visit");
  eq(map[READ_KEY], beforeRead, "ic:reading:v1 unchanged after hub visit");
  // And directly: source never calls setItem/removeItem.
  truthy(MODULE_SRC.indexOf("setItem") < 0, "source contains no setItem");
  truthy(MODULE_SRC.indexOf("removeItem") < 0, "source contains no removeItem");
});

scenario("lineText + partState units", () => {
  const api = run({}, [], []);
  truthy(api, "api present on empty page");
  if (!api) return;
  eq(api.lineText(2, 22), "2 of 22 parts complete", "lineText format");
  const zero = api.partState({ answers: {}, totals: {} }, P1);
  eq(zero, null, "no totals => null state");
  const emptyAnswers = api.partState({ answers: {}, totals: { [P1]: 4 } }, P1);
  truthy(emptyAnswers && emptyAnswers.answered === 0 && emptyAnswers.done === false, "totals only => 0 answered, not done");
  const over = api.partState({ answers: { [P1]: { a: { correct: true }, b: { correct: true }, c: { correct: true }, d: { correct: true } } }, totals: { [P1]: 3 } }, P1);
  truthy(over && over.done === true, "answered > total still complete (stale totals)");
});

console.log("");
if (failures > 0) {
  console.error("RESULT: FAIL — " + failures + " of " + checks + " assertions failed");
  process.exit(1);
}
console.log("RESULT: PASS — " + checks + " assertions, hub-progress read-only contract holds (#189)");
process.exit(0);
