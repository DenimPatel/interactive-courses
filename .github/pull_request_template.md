## Summary

<!-- What changed and why. Link the issue it resolves (e.g. "Fixes #NN").
     One issue per PR keeps reviews small — see CONTRIBUTING.md. -->

## What this changes

<!-- Files touched and the shape of the change. If a guide part was added,
     removed, renamed, or re-permalinked, note the companion-repo sync
     below. -->

## Checklist

Run these before opening the PR (see CLAUDE.md / CONTRIBUTING.md for the
full commands; CI re-runs the build, link check, linter, and `check-all.sh`):

- [ ] Built with a UTF-8 locale: `export LANG=C.UTF-8 LC_ALL=C.UTF-8`, then
      `bundle exec jekyll build --safe --trace` (exit 0). `--safe` matches
      the GitHub Pages sandbox.
- [ ] Internal link check: `bundle exec htmlproofer _site
      --disable-external --swap-urls '^/interactive-courses:'
      --ignore-empty-alt --no-enforce-https` — failure count did not
      increase vs. before the change (run before and after any page move).
- [ ] `ruby scripts/lint-content.rb` exits 0 (warn-only on pre-existing
      files; fails on new/changed files).
- [ ] `bash scripts/check-all.sh` passes (content lint, numerics checks,
      built-site guards; add `--smoke [prefix]` for the browser smoke test
      when a page changed).
- [ ] Visually checked the changed page(s) in **both themes** (light and
      dark) — canvas colours follow tokens, nothing is left in the wrong
      palette.
- [ ] No existing check was weakened, skipped, or deleted to make this
      pass; no allowlist was widened. (`check-all.sh`, CI, and the
      `scripts/check-*.js` guards are the spec — if one is wrong, fix the
      check itself and call it out here.)
- [ ] New JS/CSS (or any new feature asset): byte size stated vs the
      transfer headroom (see `scripts/check-transfer-size.js` header,
      #232); manifest updated (`--manifest`) if a new asset landed.
- [ ] Diff stays within the batch budget (MAX_DIFF 300 changed lines /
      8 files per issue; split larger work into follow-up issues/PRs).

<!-- Delete anything that does not apply (e.g. a docs-only change) and say
     so. Anything left unchecked needs a sentence explaining why. -->

## Notes for the reviewer

<!-- Anything load-bearing a skim of the diff would miss: a legacy URL kept
     for redirects, a series-YAML change, a companion-repo sync that still
     needs doing in DenimPatel/AI, a theme-token contract kept intact. -->
