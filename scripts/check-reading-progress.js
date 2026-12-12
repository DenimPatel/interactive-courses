#!/usr/bin/env node
/*
 * Reading-progress storage-shape guard (#239): the `ic:reading:v1` store
 * written by assets/js/reading-progress.js must keep its v1 shape and its
 * defensive load, whatever a returning reader's localStorage contains.
 *
 * WHY A SEPARATE FILE (not an extension of check-quiz-correct.js).
 * check-quiz-correct.js is a content scan: it extracts authored
 * QUIZ_QUESTIONS literals from guide pages and asserts one correct option
 * each — the frozen `guide:quiz:v1` shape (CLAUDE.md) is protected there
 * by being left entirely alone (criterion 2: that script still passes
 * unmodified; run it alongside this one). The reading-progress store is
 * different in kind: it is runtime JS state (#178 record, #179 frac) that
 * only exists when reading-progress.js executes, so its shape can only be
 * guarded by running the module in a Node sandbox (the
 * check-stats-viz.js pattern) against seeded / corrupt / throwing storage
 * and asserting what load()/record()/setFrac() return and persist.
 * Content-scan and runtime-sandbox checks do not belong in one file.
 *
 * v1 CONTRACT (frozen; #178 + #179):
 *   localStorage key "ic:reading:v1" → JSON { v: 1, last, visited } where
 *     v       = 1 (number, exact — anything else loads as empty)
 *     last    = permalink string of the last part read, or null
 *     visited = { <permalink>: { ts: <ms epoch>, frac: <0..1> } }
 *   load() sanitises against that contract: missing key / corrupt JSON /
 *   wrong v / non-object visited → { v: 1, last: null, visited: {} };
 *   non-object visited entries are dropped; non-finite ts/frac → 0; frac
 *   is clamped to 0..1; a non-string or empty last → null. Flat shapes
 *   like {permalink, ts, frac} are NOT v1 and must stay rejected.
 *   Storage access that throws (blocked storage, private mode, quota)
 *   never escapes the module: load() and save() swallow it (the #178
 *   contract), so a hostile store reads as empty and writes are dropped
 *   silently — a page must never crash because of a previous visit.
 *
 * BUMP RULE. v1 bytes are never reshaped in place. A future v2 must ship
 * under a new key (ic:reading:v2) or as an explicit migration inside
 * load() that reads v1 and rewrites it — old code must keep parsing v1
 * stores, and new code must keep parsing un-migrated v1 stores.
 *
 * OWNERSHIP. #178 owns recording visited/last (series-ribbon gate: only
 * aria-current part pages record; hubs/home/404 never set last). #179
 * owns frac (throttled writes, restore-on-revisit, nav bar + sr %). This
 * guard locks the shared store contract both hooks depend on; reshaping
 * it needs both owners' sign-off, not just the editor's.
 *
 * RED PROOF. The corrupt-JSON case below passes only because load()
 * guards its parse. The unguarded equivalent throws:
 *
 *     node -e "JSON.parse('{corrupt')"
 *
 * exits 1 — that throw is what this script keeps out of every page.
 *
 * SANDBOX. The module is an IIFE over (window, document) that also reads
 * bare localStorage/history at call time and, at init, touches the series
 * ribbon (#178), the continue-card, visited card tags, the progress bar /
 * sr text / back-to-top button (#179) and scroll-restoration. The stubs
 * below return null/[] for absent chrome (a hub page), a fake ribbon link
 * for the part-page cases, and a capturing scrollTo for #179 restore.
 * Each scenario gets a fresh vm context; round-trip cases share one
 * storage map across contexts to prove persistence between "pages".
 *
 * Usage: node scripts/check-reading-progress.js    (< 5s, no browser)
 * Exit 0 with assertion count when every case holds; exit 1 otherwise.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC = path.join(__dirname, "..", "assets", "js", "reading-progress.js");
const MODULE_SRC = fs.readFileSync(SRC, "utf8");
const KEY = "ic:reading:v1";

// --- assertion helpers (repo pattern: accumulate, report, exit) ------------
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
function section(name) {
  console.log("· " + name);
}
function scenario(name, fn) {
  section(name);
  try {
    fn();
  } catch (e) {
    failures += 1;
    console.error("  FAIL " + name + ": scenario threw " + (e && e.stack ? e.stack : e));
  }
}
function expectEmpty(s, label) {
  if (!s || typeof s !== "object") {
    truthy(false, label + ": load() returned a state object");
    return;
  }
  eq(s.v, 1, label + ": v=1");
  eq(s.last, null, label + ": last=null");
  eq(Object.keys(s.visited || {}).length, 0, label + ": visited empty");
}

// --- storage stubs ---------------------------------------------------------
function makeStorage(map, opts) {
  opts = opts || {};
  return {
    getItem(k) {
      if (opts.getItemThrows) throw new Error("SecurityError: access denied");
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
    },
    setItem(k, v) {
      if (opts.setThrows) {
        const err = new Error("QuotaExceededError");
        err.name = "QuotaExceededError";
        throw err;
      }
      map[k] = String(v);
    },
    removeItem(k) {
      delete map[k];
    }
  };
}

// --- DOM stubs -------------------------------------------------------------
function makeDocument(opts) {
  opts = opts || {};
  const ribbonLink = opts.ribbon
    ? {
        getAttribute(name) {
          if (name === "data-part-title") return "Part X";
          if (name === "href") return "/x/";
          return null;
        }
      }
    : null;
  return {
    readyState: "complete", // init() runs immediately, as on a parsed page
    documentElement: { scrollHeight: 1000, scrollTop: 0, style: {}, getAttribute: function () { return null; } },
    body: { scrollHeight: 1000 },
    visibilityState: "visible",
    querySelector: function () { return ribbonLink; },
    querySelectorAll: function () { return []; },
    getElementById: function () { return null; },
    createElement: function () { return { style: {}, className: "", textContent: "", setAttribute: function () {}, appendChild: function () {} }; },
    addEventListener: function () {}
  };
}

// --- sandbox factory -------------------------------------------------------
function freshEnv(opts) {
  opts = opts || {};
  const map = opts.map || {};
  if (opts.seed !== undefined) map[KEY] = opts.seed;
  const storage = makeStorage(map, opts);
  const win = {
    innerHeight: 100,
    scrollY: 0,
    location: { hash: opts.hash || "" },
    localStorage: storage,
    addEventListener: function () {},
    removeEventListener: function () {},
    requestAnimationFrame: function () { return 1; },
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    scrollTo: function (o) { win._scrollToCalls.push(o); },
    _scrollToCalls: [],
    matchMedia: function () { return { matches: false, addEventListener: function () {} }; }
  };
  const doc = makeDocument(opts);
  const history = { scrollRestoration: "auto" };
  const sandbox = {
    window: win,
    document: doc,
    localStorage: storage,
    history: history,
    console: console
  };
  if (opts.getThrows) {
    // Access itself throws (blocked storage): both the bare global the
    // module reads in load() and window.localStorage it reads in save().
    const deny = function () { throw new Error("SecurityError: localStorage access denied"); };
    Object.defineProperty(sandbox, "localStorage", { configurable: true, get: deny });
    Object.defineProperty(win, "localStorage", { configurable: true, get: deny });
  }
  vm.createContext(sandbox);
  vm.runInContext(MODULE_SRC, sandbox, { filename: "reading-progress.js" });
  return { win: win, doc: doc, history: history, map: map, storage: storage, IC: win.ICReading };
}

// --- 1. valid v1 loads -----------------------------------------------------
scenario("valid v1 load preserves last + visited ts/frac", function () {
  const env = freshEnv({
    seed: JSON.stringify({ v: 1, last: "/x/", visited: { "/x/": { ts: 123, frac: 0.5 } } })
  });
  truthy(!!env.IC, "ICReading defined after module load");
  eq(env.IC && env.IC.KEY, KEY, "KEY is ic:reading:v1");
  eq(typeof (env.IC && env.IC.load), "function", "load exported");
  eq(typeof (env.IC && env.IC.record), "function", "record exported (#178)");
  eq(typeof (env.IC && env.IC.setFrac), "function", "setFrac exported (#179)");
  const s = env.IC.load();
  eq(s.v, 1, "v preserved");
  eq(s.last, "/x/", "last preserved");
  eq(s.visited["/x/"] && s.visited["/x/"].ts, 123, "visited ts preserved");
  eq(s.visited["/x/"] && s.visited["/x/"].frac, 0.5, "visited frac preserved");
});

// --- 2. corrupt JSON → empty default, no throw -----------------------------
scenario("corrupt JSON loads as empty default (guarded parse)", function () {
  const cases = [
    ["{corrupt json", "unparseable JSON"],
    ["null", "JSON null"],
    ['"just a string"', "JSON string root"]
  ];
  for (const c of cases) {
    const env = freshEnv({ seed: c[0] });
    const s = noThrow(function () { return env.IC.load(); }, "load() with " + c[1]);
    expectEmpty(s, c[1]);
  }
});

// --- 3. missing / malformed fields → sanitised, no throw -------------------
scenario("missing fields and wrong shapes sanitise to empty/partial", function () {
  const emptySeeds = [
    [{}, "{} (no fields)"],
    [{ v: 1 }, "{v:1} (visited missing)"],
    [{ v: 1, last: "/x/", visited: "nope" }, "visited non-object"],
    [{ v: 1, last: "/x/", visited: [1, 2] }, "visited array"],
    [{ v: 2, last: "/x/", visited: { "/x/": { ts: 1, frac: 1 } } }, "v=2 rejected (bump rule)"],
    [{ permalink: "/x/", ts: 1, frac: 1 }, "flat shape rejected (not v1)"]
  ];
  for (const c of emptySeeds) {
    const env = freshEnv({ seed: JSON.stringify(c[0]) });
    const s = noThrow(function () { return env.IC.load(); }, "load() with " + c[1]);
    expectEmpty(s, c[1]);
  }

  const missing = freshEnv({}); // no key at all
  const sm = noThrow(function () { return missing.IC.load(); }, "load() with missing key");
  expectEmpty(sm, "missing key");

  // Partial sanitisation: bad entries dropped/coerced, good ones kept.
  const partial = freshEnv({
    seed: JSON.stringify({
      v: 1,
      last: 42, // non-string → null
      visited: {
        "/a/": { ts: "x", frac: 2 }, // non-numeric ts → 0, frac clamped → 1
        "/b/": "junk", // non-object entry → dropped
        "/c/": { ts: 5, frac: -1 } // frac clamped → 0
      }
    })
  });
  const sp = partial.IC.load();
  eq(sp.last, null, "non-string last → null");
  eq(sp.visited["/a/"] && sp.visited["/a/"].ts, 0, "non-numeric ts → 0");
  eq(sp.visited["/a/"] && sp.visited["/a/"].frac, 1, "frac > 1 clamped to 1");
  truthy(!Object.prototype.hasOwnProperty.call(sp.visited, "/b/"), "non-object entry dropped");
  eq(sp.visited["/c/"] && sp.visited["/c/"].ts, 5, "valid ts kept");
  eq(sp.visited["/c/"] && sp.visited["/c/"].frac, 0, "frac < 0 clamped to 0");
});

// --- 4. throwing storage never crashes the module (#178 contract) ----------
scenario("localStorage getter throws → module loads, load/record/setFrac safe", function () {
  const env = freshEnv({ getThrows: true });
  // Prove the fixture really throws on access (otherwise this case is vacuous).
  let accessThrew = false;
  try { void env.win.localStorage; } catch (e) { accessThrew = true; }
  truthy(accessThrew, "fixture: window.localStorage access throws");
  truthy(!!env.IC, "ICReading defined despite throwing getter");
  const s = noThrow(function () { return env.IC.load(); }, "load() with throwing getter");
  expectEmpty(s, "throwing getter");
  noThrow(function () { env.IC.record("/x/"); }, "record() with throwing getter");
  noThrow(function () { env.IC.setFrac("/x/", 0.5); }, "setFrac() with throwing getter");
});

scenario("localStorage getItem throws → load reads empty, no throw", function () {
  const env = freshEnv({ getItemThrows: true });
  truthy(!!env.IC, "ICReading defined despite throwing getItem");
  const s = noThrow(function () { return env.IC.load(); }, "load() with throwing getItem");
  expectEmpty(s, "throwing getItem");
  noThrow(function () { env.IC.record("/x/"); }, "record() with throwing getItem");
});

scenario("localStorage setItem throws (quota) → record/setFrac safe, nothing persists", function () {
  const env = freshEnv({ setThrows: true });
  truthy(!!env.IC, "ICReading defined despite throwing setItem");
  noThrow(function () { env.IC.record("/x/"); }, "record() with quota-full storage");
  noThrow(function () { env.IC.setFrac("/x/", 0.5); }, "setFrac() with quota-full storage");
  eq(env.map[KEY], undefined, "nothing persisted when setItem throws");
  const s = env.IC.load();
  expectEmpty(s, "quota-full storage");
});

// --- 5. round-trip: record → fresh load; setFrac → fresh load --------------
scenario("record/setFrac round-trip preserves last + visited ts/frac", function () {
  const map = {};
  const a = freshEnv({ map: map });
  a.IC.record("/y/");
  truthy(typeof map[KEY] === "string" && map[KEY].length > 0, "record() persisted ic:reading:v1");

  // Fresh "page": new context, same storage backing map.
  const s1 = freshEnv({ map: map }).IC.load();
  eq(s1.last, "/y/", "round-trip last preserved");
  truthy(typeof (s1.visited["/y/"] && s1.visited["/y/"].ts) === "number", "round-trip ts is a number");
  truthy(s1.visited["/y/"] && s1.visited["/y/"].ts > 0, "round-trip ts > 0");
  eq(s1.visited["/y/"] && s1.visited["/y/"].frac, 0, "fresh visit frac starts 0");

  a.IC.setFrac("/y/", 0.75);
  const s2 = freshEnv({ map: map }).IC.load();
  eq(s2.visited["/y/"] && s2.visited["/y/"].frac, 0.75, "setFrac() persisted frac");
  eq(s2.visited["/y/"] && s2.visited["/y/"].ts, s1.visited["/y/"] && s1.visited["/y/"].ts, "setFrac() keeps ts");
  eq(s2.last, "/y/", "setFrac() leaves last unchanged");

  a.IC.record("/y/");
  const s3 = freshEnv({ map: map }).IC.load();
  eq(s3.visited["/y/"] && s3.visited["/y/"].frac, 0.75, "record() preserves existing frac");

  a.IC.setFrac("/z/", 0.25);
  a.IC.setFrac("/y/", 7);
  const s4 = freshEnv({ map: map }).IC.load();
  eq(s4.visited["/z/"] && s4.visited["/z/"].frac, 0.25, "setFrac() creates a new entry");
  eq(s4.visited["/y/"] && s4.visited["/y/"].frac, 1, "setFrac() clamps frac to 1");
  eq(s4.last, "/y/", "setFrac() on other paths leaves last unchanged");

  noThrow(function () { a.IC.setFrac("/y/", NaN); }, "setFrac(NaN) does not throw");
  eq(freshEnv({ map: map }).IC.load().visited["/y/"].frac, 1, "NaN frac ignored");
  noThrow(function () { a.IC.record(""); }, "record('') does not throw");
  noThrow(function () { a.IC.record(null); }, "record(null) does not throw");
  eq(freshEnv({ map: map }).IC.load().last, "/y/", "invalid record() leaves last unchanged");
});

// --- 6. init hooks tolerated: #178 ribbon gate, #179 restore ---------------
scenario("init tolerates hub chrome (no ribbon → nothing recorded)", function () {
  const env = freshEnv({ map: {} });
  truthy(!!env.IC, "module initialised with all-null chrome");
  eq(env.IC.load().last, null, "no ribbon → last stays null (hubs never set last)");
  eq(Object.keys(env.IC.load().visited).length, 0, "no ribbon → visited stays empty");
});

scenario("init records from the series ribbon on a part page (#178)", function () {
  const env = freshEnv({ map: {}, ribbon: true });
  eq(env.IC.load().last, "/x/", "ribbon aria-current href recorded as last");
  truthy(!!env.IC.load().visited["/x/"], "ribbon visit recorded in visited");
  eq(env.IC.load().visited["/x/"] && env.IC.load().visited["/x/"].frac, 0, "ribbon visit frac starts 0");
});

scenario("init restores stored frac on revisit, fragment wins (#179)", function () {
  const seed = JSON.stringify({ v: 1, last: "/x/", visited: { "/x/": { ts: 1, frac: 0.5 } } });
  const env = freshEnv({ map: {}, ribbon: true, seed: seed });
  // maxScroll = scrollHeight(1000) - innerHeight(100) = 900; 0.5 * 900 = 450
  eq(env.history.scrollRestoration, "manual", "scrollRestoration set to manual");
  eq(env.win._scrollToCalls.length, 1, "restore issued exactly one scrollTo");
  eq(env.win._scrollToCalls[0] && env.win._scrollToCalls[0].top, 450, "restore top = frac * maxScroll");

  const frag = freshEnv({ map: {}, ribbon: true, seed: seed, hash: "#section" });
  eq(frag.history.scrollRestoration, "auto", "fragment present → scrollRestoration untouched");
  eq(frag.win._scrollToCalls.length, 0, "fragment present → no restore scroll");
});

// --- report ------------------------------------------------------------------
if (failures > 0) {
  console.error("FAIL: reading-progress storage guard — " + failures + " of " + checks + " assertions failed");
  process.exit(1);
}
console.log(
  "PASS: ic:reading:v1 guard holds — valid loads, corrupt/missing/malformed sanitise, " +
  "throwing storage safe, record/setFrac round-trip (" + checks + " assertions)"
);
process.exit(0);
