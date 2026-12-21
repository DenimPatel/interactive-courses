#!/usr/bin/env bash
# Single entry point for every local check (issue #8).
#
# Usage:
#   bash scripts/check-all.sh                      # all core checks
#   bash scripts/check-all.sh --smoke [prefix...]  # core checks + browser smoke test
#
#   --smoke              also run scripts/smoke-guides.js (real browser, slow:
#                        ~400s unscoped). With no prefix it smokes every built
#                        page; each prefix scopes it like
#                        `node scripts/smoke-guides.js <prefix>`.
#   -h, --help           print this header and exit
#
# Runs, in order: lint-content, the eight numerics checks
# (check-stats-viz, check-genmedia-viz, check-llm-app-sim, check-lie-viz,
# check-calc-viz, check-serving-sim, check-prob-viz, check-linalg-viz),
# a Jekyll build only if _site is absent or stale (any Jekyll input newer
# than _site/index.html), check-inline-scripts against _site,
# check-search-index against _site (built index urls = _data permalinks,
# #237), check-reading-progress (#239: ic:reading:v1 store shape /
# defensive load — Node sandbox, no _site dependency),
# build-multimodal-embeddings --check (#240 freshness guard: committed
# assets/data/multimodal-embeddings.json byte-matches regeneration), check-print
# (#238: print-media smoke on 3 sampled pages — RED until #183 lands),
# check-transfer-size
# against _site, check-mobile-overflow (real browser,
# 390px viewport — a core step since #96, unlike the opt-in smoke test
# below), check-stylesheet-order,
# check-no-external-links, check-no-math-random, check-no-raw-hex,
# check-quiz-correct, check-math-delimiters, inject-skip-target --check, inject-theme-head
# --check, and — only behind --smoke — smoke-guides. No check is skipped,
# every constituent runs exactly as documented in CLAUDE.md/README.md.
#
# check-mobile-overflow needs Playwright + a browser install, like the
# smoke test, but it is NOT behind --smoke (#96): the issue's criterion is
# an unconditional core step after the build. In an environment without
# Playwright it fails closed (exit 1, never a silent skip); install it
# with `npm i -g playwright` (or set NODE_PATH / use the npx cache).
#
# All checks run even after a failure, each printing its own PASS/FAIL
# line with timing, followed by a summary table. Exits 1 if any constituent
# exited non-zero, 0 only if every check passed (2 on usage error).
#
# Deliberate NON-gate (#240): scripts/check-citation-hosts.js is an
# info-only citation-host inventory that always exits 0 by design (see
# its header); it is intentionally NOT wired as a check-all step.

set -uo pipefail

usage() {
  sed -n '2,25p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

SMOKE=0
SMOKE_PREFIXES=()
for arg in "$@"; do
  if [ "$SMOKE" -eq 1 ]; then
    SMOKE_PREFIXES+=("$arg")
  elif [ "$arg" = "--smoke" ]; then
    SMOKE=1
  elif [ "$arg" = "-h" ] || [ "$arg" = "--help" ]; then
    usage
    exit 0
  else
    echo "check-all: unknown argument: $arg (only --smoke [prefix...] is supported)" >&2
    usage >&2
    exit 2
  fi
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 2

# Ruby defaults to US-ASCII in some environments and the Jekyll build dies
# on the site's em-dashes without a UTF-8 locale (see CLAUDE.md).
case "${LANG:-}" in *UTF-8*|*utf8*|*UTF8*) ;; *) export LANG=C.UTF-8 ;; esac
case "${LC_ALL:-}" in *UTF-8*|*utf8*|*UTF8*) ;; *) export LC_ALL=C.UTF-8 ;; esac

FAILED=0
declare -a NAMES=() STATUSES=() DURATIONS=()

run_check() {
  local name="$1"
  shift
  echo
  echo "==> $name"
  printf '    %s\n' "$*"
  local start end rc dur status
  start="$(date +%s.%N)"
  "$@"
  rc=$?
  end="$(date +%s.%N)"
  dur="$(awk -v s="$start" -v e="$end" 'BEGIN{printf "%.1fs", e - s}')"
  if [ "$rc" -eq 0 ]; then
    status="PASS"
  else
    status="FAIL (exit $rc)"
    FAILED=1
  fi
  NAMES+=("$name")
  STATUSES+=("$status")
  DURATIONS+=("$dur")
  echo "--- $status: $name ($dur)"
}

# --- core checks, in the order prescribed by issue #8 -----------------------

run_check "lint-content" ruby scripts/lint-content.rb

run_check "check-stats-viz (numerics)" node scripts/check-stats-viz.js
run_check "check-genmedia-viz (numerics)" node scripts/check-genmedia-viz.js
run_check "check-llm-app-sim (numerics)" node scripts/check-llm-app-sim.js
run_check "check-lie-viz (numerics)" node scripts/check-lie-viz.js
run_check "check-calc-viz (numerics)" node scripts/check-calc-viz.js
run_check "check-serving-sim (numerics)" node scripts/check-serving-sim.js
run_check "check-prob-viz (numerics)" node scripts/check-prob-viz.js
run_check "check-linalg-viz (numerics)" node scripts/check-linalg-viz.js

# check-inline-scripts runs against the built site. Build first only when
# _site is absent or stale: a Jekyll input (content, _data, includes,
# layouts, assets, templates, config, Gemfile) newer than _site/index.html.
# README.md/CLAUDE.md are excluded from the build (see _config.yml) and
# scripts/ is not a Jekyll input, so neither counts as staleness.
if [ ! -f _site/index.html ]; then
  echo
  echo "==> _site is absent; building first"
  run_check "jekyll build --safe --trace" bundle exec jekyll build --safe --trace
elif [ -n "$(find ai vision math _data _includes _layouts assets _templates _config.yml Gemfile index.md 404.html -type f -newer _site/index.html 2>/dev/null | head -n 1)" ]; then
  echo
  echo "==> _site is stale (a Jekyll input is newer than _site/index.html); building first"
  run_check "jekyll build --safe --trace" bundle exec jekyll build --safe --trace
else
  echo
  echo "==> _site is up to date; not rebuilding"
fi

run_check "check-inline-scripts" node scripts/check-inline-scripts.js _site

# Search-index freshness (#237): built index urls (baseurl-stripped) must
# equal the _data/series permalinks (parts+appendix, hubs excluded) — a
# stale _site after a _data edit serves dead/missing search results.
run_check "check-search-index" node scripts/check-search-index.js _site

# Reading-progress store guard (#239): ic:reading:v1 v1 shape + defensive
# load (corrupt/missing/quota-throw → empty, never a crash) exercised in a
# Node sandbox against reading-progress.js. No _site dependency.
run_check "check-reading-progress" node scripts/check-reading-progress.js

# Multimodal-embeddings freshness guard (#240): committed
# assets/data/multimodal-embeddings.json must byte-match a fresh
# regeneration (build-multimodal-embeddings.js --check writes nothing,
# exits 1 naming the file on mismatch). Node sandbox, no _site dep.
run_check "build-multimodal-embeddings --check" node scripts/build-multimodal-embeddings.js --check

# Print-media smoke (#238): sampled pages (guide-kit + llm-training +
# legacy MVG) under print emulation — c1 chrome/controls hidden, c2 quiz
# answers revealed, c3 no blank-box canvases, PDF proxy. Core step
# (fast, ~6s; reuses the existing Playwright install like
# check-mobile-overflow). WIRING DECISION (option (i), #238): wired NOW,
# deliberately RED on this commit — rule 9 reproduce-first proof captured
# on the pre-#183 tree; #183's print stylesheet lands immediately after in
# this batch and turns it green, so the PR head is green. Intermediate
# red check-all/CI on the draft branch is expected and honest, not a
# regression: the guard must exist before the stylesheet it guards.
run_check "check-print" node scripts/check-print.js

# Hub progress read-only guard (#189): hub-progress.js reads guide:quiz:v1 +
# ic:reading:v1 defensively and never writes either store — Node sandbox
# against seeded / corrupt / throwing storage. No _site dependency.
run_check "check-hub-progress" node scripts/check-hub-progress.js

# Per-page transfer-size budget (#97): html + unique local CSS/JS per page
# against the median/max thresholds in check-transfer-size.js. Core step
# (after the build, unconditional) — the #93 thresholds pass as re-baselined
# for #91's containment rule (see the script header). Headroom below 5% is
# report-only WARN (#232: never fails here; --strict-headroom is manual).
run_check "check-transfer-size" node scripts/check-transfer-size.js _site

# Mobile horizontal-overflow sweep (#96): loads every built page at a
# 390px viewport and fails on any page whose document scrollWidth exceeds
# 390. Core step (after the build), NOT behind --smoke — see the header.
run_check "check-mobile-overflow" node scripts/check-mobile-overflow.js

run_check "check-stylesheet-order" node scripts/check-stylesheet-order.js
run_check "check-no-external-links" node scripts/check-no-external-links.js
run_check "check-no-math-random" node scripts/check-no-math-random.js
run_check "check-no-raw-hex" node scripts/check-no-raw-hex.js
run_check "check-quiz-correct" node scripts/check-quiz-correct.js
run_check "check-math-delimiters" node scripts/check-math-delimiters.js
run_check "inject-skip-target --check" node scripts/inject-skip-target.js --check
run_check "inject-theme-head --check" node scripts/inject-theme-head.js --check

# --- optional browser smoke test, only behind --smoke ------------------------

if [ "$SMOKE" -eq 1 ]; then
  if [ "${#SMOKE_PREFIXES[@]}" -eq 0 ]; then
    run_check "smoke-guides" node scripts/smoke-guides.js
  else
    for prefix in "${SMOKE_PREFIXES[@]}"; do
      run_check "smoke-guides $prefix" node scripts/smoke-guides.js "$prefix"
    done
  fi
fi

# --- summary -----------------------------------------------------------------

echo
echo "================ SUMMARY ================"
for i in "${!NAMES[@]}"; do
  printf '%-8s %-42s %s\n' "${STATUSES[$i]}" "${NAMES[$i]}" "${DURATIONS[$i]}"
done

if [ "$FAILED" -ne 0 ]; then
  echo "RESULT: FAIL — at least one check failed (see above)"
  exit 1
fi
echo "RESULT: PASS — all checks passed"
exit 0
