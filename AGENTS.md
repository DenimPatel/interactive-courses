# AGENTS.md

Read `CLAUDE.md` first — it is the source of truth for commands, architecture, and invariants; this file only points there and copies nothing from it.

- Build/check entry point: `bash scripts/check-all.sh` (see "Commands" in `CLAUDE.md`); export `LANG=C.UTF-8 LC_ALL=C.UTF-8`, PATH via mise shims, before Ruby/Jekyll.
- `_data/` is the source of truth (series/part lists live in YAML, not pages).
- Internal links via `relative_url`; never link to DenimPatel/AI; never break a URL (keep `redirect_from`).
- Quote every front-matter string value.
- Generic primitives go in the guide kit; domain-shaped code goes in the series file. Scaffold new content with `scripts/new-part.sh` / `scripts/new-series.sh`.
