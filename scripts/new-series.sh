#!/usr/bin/env bash
# Scaffold a brand-new guide series: its _data/series/<id>.yml, a hub page, and a
# registration under _data/sections.yml.
#
# Usage: scripts/new-series.sh <section> <series_id>
#   section   - an existing section id in _data/sections.yml (ai, vision, math)
#   series_id - the new series' id, e.g. guide_kit_demo (becomes _data/series/guide_kit_demo.yml)
#
# All validation (section exists, series_id is a safe id, nothing already exists
# or is already registered) runs BEFORE any file is written, so invalid input
# leaves the tree untouched. _data/sections.yml is edited by textual insertion
# of the one new `- <series_id>` line into the section's series: list (the same
# insertion-only approach as scripts/new-part.sh): existing lines, including
# header comments and quoting elsewhere in the file, are copied byte-identically.
#
# After this runs:
#   - Add parts with scripts/new-part.sh <series_id> <slug> (the series starts with zero
#     parts, so the hub will render an empty grid until you add at least one).
#   - Fill in the hub page's REPLACE_* placeholders.

set -euo pipefail

if [ $# -ne 2 ]; then
  echo "usage: $0 <section> <series_id>" >&2
  exit 1
fi

SECTION="$1"
SERIES_ID="$2"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERIES_FILE="$ROOT/_data/series/${SERIES_ID}.yml"
SECTIONS_FILE="$ROOT/_data/sections.yml"

# --- Validation (nothing below this block writes to the tree until every
# check has passed) -------------------------------------------------------

if ! [[ "$SERIES_ID" =~ ^[A-Za-z_][A-Za-z0-9_-]*$ ]]; then
  echo "error: invalid series_id '$SERIES_ID' (want [A-Za-z_][A-Za-z0-9_-]*: letters, digits, '_' or '-', not starting with a digit)" >&2
  exit 1
fi

if [ -f "$SERIES_FILE" ]; then
  echo "error: $SERIES_FILE already exists" >&2
  exit 1
fi

SLUG="${SERIES_ID//_/-}"
HUB="/${SECTION}/${SLUG}/"
HUB_FILE="$ROOT${HUB}index.md"

if [ -f "$HUB_FILE" ]; then
  echo "error: $HUB_FILE already exists" >&2
  exit 1
fi

if [ ! -f "$SECTIONS_FILE" ]; then
  echo "error: $SECTIONS_FILE does not exist" >&2
  exit 1
fi

# Preflight: verify the section exists in _data/sections.yml, that its
# series: list is in block style, and that the new id is not already
# registered under any section; compute the insertion-only new contents of
# sections.yml into a scratch file (in /tmp, cleaned up on exit). Existing
# lines are copied unchanged - no YAML round-trip - so header comments and
# quoting elsewhere in the file survive byte-identically.
PREPARED_SECTIONS="$(mktemp)"
trap 'rm -f "$PREPARED_SECTIONS"' EXIT
NEW_SERIES_SECTION="$SECTION" NEW_SERIES_ID="$SERIES_ID" \
SECTIONS_FILE="$SECTIONS_FILE" PREPARED_SECTIONS="$PREPARED_SECTIONS" \
ruby -ryaml -rdate <<'RUBY'
section   = ENV.fetch("NEW_SERIES_SECTION")
series_id = ENV.fetch("NEW_SERIES_ID")
path      = ENV.fetch("SECTIONS_FILE")
out       = ENV.fetch("PREPARED_SECTIONS")

def unquote(v)
  v = v.strip
  if v.length >= 2 && v.start_with?('"') && v.end_with?('"')
    v[1...-1].gsub('\\\\', "\0").gsub('\\"', '"').gsub("\0", '\\')
  elsif v.length >= 2 && v.start_with?("'") && v.end_with?("'")
    v[1...-1].gsub("''", "'")
  else
    v.sub(/\s+#.*\z/, "").strip
  end
end

text  = File.read(path, encoding: "UTF-8")
lines = text.lines

# Section header lines (`- id: <value>`) and their ids, in file order.
headers = []
lines.each_with_index do |line, i|
  headers << [i, unquote(Regexp.last_match(1))] if line =~ /\A-\s+id:\s*(.+?)\s*\z/
end

target = headers.find { |(_i, id)| id == section }
abort "error: section '#{section}' not found in #{path}" unless target

# Locate a section's block-style `series:` list between its header and the
# next header. Returns [series_idx, indent, values, insert_idx], or nil when
# the section has no `series:` key. Aborts (when required) on a non-block
# `series:` value, which textual insertion cannot extend safely.
def series_list(lines, from_idx, to_idx, section_id, required, path)
  series_idx = nil
  j = from_idx + 1
  while j < to_idx
    if lines[j] =~ /\A  series:\s*(#.*)?\z/
      series_idx = j
      break
    elsif lines[j] =~ /\A  series:/
      abort "error: section '#{section_id}' in #{path} has a non-block-style series: value; register '#{ENV.fetch('NEW_SERIES_ID')}' by hand"
    end
    j += 1
  end
  return nil if series_idx.nil? && !required
  abort "error: section '#{section_id}' in #{path} has no series: list; add the series by hand" if series_idx.nil?

  indent = nil
  values = []
  last_item = nil
  k = series_idx + 1
  while k < to_idx
    line = lines[k]
    if line =~ /\A(\s+)-\s+(\S+)\s*(?:#.*)?\z/
      indent ||= Regexp.last_match(1)
      values << unquote(Regexp.last_match(2))
      last_item = k
    elsif line.strip.empty?
      break
    elsif line =~ /\A\s*#/
      # Comment inside (or trailing) the list: keep scanning; insertion
      # still lands right after the last item line.
    else
      break
    end
    k += 1
  end
  insert_idx = last_item ? last_item + 1 : series_idx + 1
  [series_idx, indent || "    ", values, insert_idx]
end

to_idx = (headers[headers.index(target) + 1]&.first) || lines.length
_series_idx, indent, _values, insert_idx =
  series_list(lines, target[0], to_idx, section, true, path)

headers.each do |idx, id|
  nxt = (headers[headers.index([idx, id]) + 1]&.first) || lines.length
  found = series_list(lines, idx, nxt, id, false, path)
  next unless found
  if found[2].include?(series_id)
    abort "error: series '#{series_id}' is already registered under section '#{id}' in #{path}"
  end
end

work = lines.dup
# A final line without a newline needs one before a following inserted line
# can stand on its own; the file's trailing-newline status is restored below.
work[-1] = work[-1] + "\n" if work.any? && !work[-1].end_with?("\n")
work.insert(insert_idx, "#{indent}- #{series_id}\n")
result = work.join
result = result.sub(/\n\z/, "") if !text.empty? && !text.end_with?("\n")

# The prepared contents must still parse and must register the new series.
doc = YAML.safe_load(result, permitted_classes: [Date, Time])
unless doc.is_a?(Array) && doc.any? { |s| s.is_a?(Hash) && s["id"] == section && Array(s["series"]).include?(series_id) }
  abort "error: internal: prepared contents for #{path} do not register '#{series_id}' under '#{section}'"
end

File.write(out, result)
RUBY

# --- Writes (validation passed) ------------------------------------------

# 1. The series YAML — starts with no parts; scripts/new-part.sh appends them.
cat > "$SERIES_FILE" <<EOF
# One source of truth for the REPLACE_WITH_TITLE guide's part list.
# Part numbers live here only - page descriptions/titles must not restate them.
hub: ${HUB}
title: "REPLACE_WITH_TITLE"
parts:
EOF
echo "Wrote $SERIES_FILE (title placeholder, zero parts — add parts with scripts/new-part.sh ${SERIES_ID} <slug>)."

# 2. The hub page.
mkdir -p "$(dirname "$HUB_FILE")"
cat > "$HUB_FILE" <<EOF
---
layout: series-hub
title: "REPLACE_WITH_TITLE"
description: "REPLACE_WITH_DESCRIPTION"
permalink: "${HUB}"
section: "${SECTION}"
series: "${SERIES_ID}"
---

REPLACE_WITH_INTRO_COPY
EOF
echo "Wrote $HUB_FILE."

# 3. Register the series under its section (insertion-only; see preflight).
cat "$PREPARED_SECTIONS" > "$SECTIONS_FILE"
rm -f "$PREPARED_SECTIONS"
trap - EXIT
echo "Registered '${SERIES_ID}' under section '${SECTION}' in $SECTIONS_FILE."
