#!/usr/bin/env bash
# Add a new part to an existing guide series.
#
# Usage: scripts/new-part.sh <series_id> <slug>
#   series_id  - the _data/series/<series_id>.yml file to extend (e.g. llm_training)
#   slug       - the last path segment for the new page's permalink
#
# What it does:
#   1. Inserts a new entry into the `parts:` list of _data/series/<series_id>.yml
#      (before `appendix:` when the series has one, otherwise after the last
#      part) with num = (current max num) + 1. Existing lines are never
#      reformatted: the diff is the new entry's lines only.
#   2. Writes the page from _templates/guide-part.html at the series' directory + /<slug>/index.html.
#   3. Reports any "<N>-part" strings elsewhere in the repo that mention this series by
#      name, so you can update them by hand (scripts/lint-content.rb also catches these).
#
# Acts-bearing series: _includes/series-nav.html groups pills by act id
# (`acts: [{id, label}]` at the top level; each part carries `act: <id>`), so a
# part with no matching `act:` is invisible in the ribbon. For those series
# this script mirrors the last part's `act:` (the new part continues the final
# act; move it by hand if you meant a new one). If no valid act can be
# determined it exits non-zero naming the slug and series, leaving the YAML
# unmodified (#15 tightened criterion 2: a warning alone is not enough).
#
# This only touches new files plus the one inserted YAML entry - it never edits
# an existing page. Fill in the REPLACE_* placeholders in the new page and YAML
# entry before publishing.

set -euo pipefail

if [ $# -ne 2 ]; then
  echo "usage: $0 <series_id> <slug>" >&2
  exit 1
fi

SERIES_ID="$1"
SLUG="$2"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERIES_FILE="$ROOT/_data/series/${SERIES_ID}.yml"
TEMPLATE="$ROOT/_templates/guide-part.html"

if [ ! -f "$SERIES_FILE" ]; then
  echo "error: $SERIES_FILE does not exist. Use scripts/new-series.sh to create a new series." >&2
  exit 1
fi

# Derive the series' base URL directory from the `hub:` key (e.g. /ai/llm-training/).
# NEXT_NUM is max(existing parts num) + 1 (0-based series e.g. multi_view_geometry
# handled by the same formula). NEXT_ACT is the last part's act id, or "" when the
# series declares no acts list.
HUB=$(ruby -ryaml -rdate -e "
doc = YAML.safe_load(File.read('$SERIES_FILE'), permitted_classes: [Date, Time])
puts doc['hub']
")
NEXT_NUM=$(ruby -ryaml -rdate -e "
doc = YAML.safe_load(File.read('$SERIES_FILE'), permitted_classes: [Date, Time])
parts = doc['parts'] || []
nums = parts.map { |p| p['num'].to_i }
puts(nums.empty? ? 1 : nums.max + 1)
")
NEXT_ACT=$(ruby -ryaml -rdate -e "
doc = YAML.safe_load(File.read('$SERIES_FILE'), permitted_classes: [Date, Time])
acts = doc['acts']
if acts && !acts.empty?
  parts = doc['parts'] || []
  last_act = (parts.last || {})['act']
  puts last_act if last_act && acts.any? { |a| a.is_a?(Hash) && a['id'] == last_act }
end
" 2>/dev/null || echo "")
NEXT_ACT=${NEXT_ACT%$'\n'}
if ruby -ryaml -rdate -e "
doc = YAML.safe_load(File.read('$SERIES_FILE'), permitted_classes: [Date, Time])
acts = doc['acts']
exit((acts && !acts.empty?) ? 0 : 1)
" 2>/dev/null; then
  if [ -z "$NEXT_ACT" ]; then
    echo "error: series '$SERIES_ID' declares acts: but no valid act could be determined for new slug '$SLUG' (last part has no act matching an acts id)." >&2
    echo "error: $SERIES_FILE left unmodified. Add the part by hand, mirroring an existing part's act: value." >&2
    exit 1
  fi
fi

PERMALINK="${HUB}${SLUG}/"
PAGE_DIR="$ROOT$(echo "$PERMALINK" | sed 's:/*$::')"
PAGE_FILE="$PAGE_DIR/index.html"

if [ -f "$PAGE_FILE" ]; then
  echo "error: $PAGE_FILE already exists" >&2
  exit 1
fi

# 1. Insert the new part into the parts: list. The old script cat-appended at
# EOF, which lands the entry in appendix: (14 of 16 series end with appendix:)
# and the part never counts. Instead we insert before the first top-level
# key after `parts:` (normally `appendix:`), or at end of parts when there is
# no following top-level key (e.g. guide_kit_demo.yml, multi_view_geometry.yml
# end with parts). Pure insertion: existing lines are copied byte-identically
# (awk prints each line unchanged; no YAML round-trip, no reformatting). Done
# in awk (POSIX, already depended on via sed/grep) rather than Python so the
# script stays on the bash+ruby toolchain CI guarantees (ruby 3.1, .github/
# workflows/ci.yml) — the script already shells out to ruby for hub/num.
ENTRY_FILE="$(mktemp)"
if [ -n "$NEXT_ACT" ]; then
  printf '  - num: %s\n    act: %s\n    title: "REPLACE_WITH_TITLE"\n    short: "Part %s"\n    permalink: %s\n    blurb: "REPLACE_WITH_ONE_LINE_BLURB"\n    # A brand-new part has no legacy URL to redirect from — add a `legacy:` key\n    # (and a matching redirect_from: on the page) only if this replaces an old page.\n' \
    "$NEXT_NUM" "$NEXT_ACT" "$NEXT_NUM" "$PERMALINK" > "$ENTRY_FILE"
else
  printf '  - num: %s\n    title: "REPLACE_WITH_TITLE"\n    short: "Part %s"\n    permalink: %s\n    blurb: "REPLACE_WITH_ONE_LINE_BLURB"\n    # A brand-new part has no legacy URL to redirect from — add a `legacy:` key\n    # (and a matching redirect_from: on the page) only if this replaces an old page.\n' \
    "$NEXT_NUM" "$NEXT_NUM" "$PERMALINK" > "$ENTRY_FILE"
fi
TMP_YAML="$(mktemp)"
# Insertion point: the first top-level key after `parts:` (normally
# `appendix:`), else end of file (series ending with parts). Zero-parts series
# (new-series.sh output) have `parts:` as the last top-level key, so EOF is
# immediately after it. awk prints lines unchanged, but it terminates a final
# line that lacks one (statistics.yml, probability.yml have no trailing
# newline): when the source lacks a trailing newline we strip awk's added one
# again, provided the insertion happened before EOF (it always does when the
# file ends with appendix: or other keys). When the insertion is itself at
# EOF we instead keep the newline — the entry lines need one to follow the
# previous last line, and a file that ended without one gains exactly those
# bytes and nothing else.
HAD_TRAILING_NL=1
if [ -n "$(tail -c 1 "$SERIES_FILE")" ]; then HAD_TRAILING_NL=0; fi
awk -v entry="$ENTRY_FILE" '
  BEGIN { while ((getline line < entry) > 0) e[++n] = line }
  /^parts:[ \t]*$/ { print; inparts = 1; next }
  inparts && /^[^ \t#]/ && !inserted {
    for (i = 1; i <= n; i++) print e[i]
    inserted = 1
  }
  { print }
  END {
    if (!inserted) {
      for (i = 1; i <= n; i++) print e[i]
    }
  }
' "$SERIES_FILE" > "$TMP_YAML"
if [ "$HAD_TRAILING_NL" -eq 0 ]; then
  # Re-strip the final newline awk added, unless our entry was appended at
  # EOF (then the newline separates the old last line from the entry).
  if grep -q "^appendix:" "$SERIES_FILE"; then
    SELFFIX_TMP="$(mktemp)"
    head -c -1 "$TMP_YAML" > "$SELFFIX_TMP" && mv "$SELFFIX_TMP" "$TMP_YAML"
  fi
fi
if ! cmp -s "$TMP_YAML" "$SERIES_FILE"; then
  cat "$TMP_YAML" > "$SERIES_FILE"
fi
rm -f "$ENTRY_FILE" "$TMP_YAML"
echo "Inserted part ${NEXT_NUM} into parts: in $SERIES_FILE (fill in the REPLACE_* placeholders)."

# 2. Write the page from the template, substituting what we know.
mkdir -p "$PAGE_DIR"
sed \
  -e "s#REPLACE_SERIES_ID#${SERIES_ID}#g" \
  -e "s#REPLACE/WITH/PERMALINK#$(echo "$PERMALINK" | sed 's:^/::;s:/$::')#g" \
  "$TEMPLATE" > "$PAGE_FILE"
echo "Wrote $PAGE_FILE from $TEMPLATE (fill in the REPLACE_* placeholders, including section:)."

# 3. Point out "<N>-part" counters that likely need bumping.
echo
echo "Counter strings possibly referring to this series (check by hand, or rely on"
echo "scripts/lint-content.rb to catch stale ones once you commit):"
grep -rn "[0-9]\+-part" "$ROOT" \
  --include="*.md" --include="*.html" --include="*.yml" \
  --exclude-dir=_site --exclude-dir=.git --exclude-dir=vendor \
  | grep -i "${SERIES_ID//_/[ -]}" || echo "  (none found by name match - search manually if the series has another common name)"
