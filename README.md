# Interactive Courses

[![CI](https://github.com/DenimPatel/interactive-courses/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DenimPatel/interactive-courses/actions/workflows/ci.yml?query=branch%3Amain)
[![GitHub Pages](https://github.com/DenimPatel/interactive-courses/actions/workflows/pages.yml/badge.svg)](https://denimpatel.github.io/interactive-courses/)

[![Home page of Interactive Courses — “Interactive guides, built from scratch”, with AI, Vision & Geometry and Math guide cards below](.github/readme/home.png)](https://denimpatel.github.io/interactive-courses/)

A Jekyll site published by GitHub Pages at
https://denimpatel.github.io/interactive-courses/. It holds every hand-written
interactive guide. The per-series part counts below are lint-checked against
`_data/series/*.yml` (parts only — appendix entries, which have no part
number, are not counted) by check 9 in `scripts/lint-content.rb`. Keep each
inventory line in the form
``- <Series Name> (`<slug>`): N parts``, where `<slug>` is the series YAML
filename without `.yml`:

- **AI**
  - LLM Training (`llm_training`): 15 parts
  - LLM Serving (`llm_serving`): 20 parts
  - Building with LLMs (`building_with_llms`): 17 parts
  - Agents in Action (`agents_in_action`): 19 parts
  - Generative Media (`generative_media`): 20 parts
  - Multimodal Models (`multimodal`): 16 parts
- **Vision & Geometry**
  - Multi-View Geometry (`multi_view_geometry`): 20 parts
  - Nonlinear Optimization (`nonlinear_optimization`): 5 parts
  - Lie Groups & Lie Algebras (`lie_theory`): 12 parts
  - Guide Kit Demo (`guide_kit_demo`): 1 part (demo, not real content)
- **Math**
  - Linear Algebra (`linear_algebra`): 22 parts
  - Calculus (`calculus`): 14 parts
  - Calculus in Motion (`calculus_in_motion`): 14 parts
  - Probability (`probability`): 20 parts
  - Probability in Action (`probability_in_action`): 20 parts
  - Statistics (`statistics`): 32 parts

**Totals:** 267 parts across 16 series files — 266 parts across the 15 real guides, plus the
1-part Guide Kit Demo (a working example of the guide kit, not real content).

Every guide part page — and every appendix page — is a standalone
`<!DOCTYPE html>` document of hand-written `<canvas>` and vanilla JS — no
framework, no npm, no build step beyond Jekyll. The 19 pages that use a Jekyll
layout instead are the homepage (`index.md`), the three section hubs, fourteen
series hubs (`layout: series-hub`), and `404.html`; the two LLM series hubs
(`ai/llm-training/index.html`, `ai/llm-serving/index.html`) are hand-built
standalone documents like the part pages.

## Building it

First step on a fresh clone — install the gems, build the site, and get the
exact next command printed for you:

```bash
bash scripts/bootstrap.sh
```

That sets `LANG=C.UTF-8`/`LC_ALL=C.UTF-8` for its own process tree, runs
`bundle install`, builds with `bundle exec jekyll build --safe --trace`, and
prints `bash scripts/check-all.sh` as the next step. It is idempotent — safe
to re-run. (Your own shell still needs the `export` below for manual
commands.) Or do it by hand — this is what the bootstrap does:

```bash
export LANG=C.UTF-8 LC_ALL=C.UTF-8    # Ruby defaults to US-ASCII here; the build dies on
                                        # the site's em-dashes without this

bundle install                         # first time only
bundle exec jekyll build --safe --trace
bundle exec jekyll serve               # local preview at http://localhost:4000/interactive-courses/
```

Toolchain versions are pinned at the repo root: `.ruby-version` pins Ruby
3.1 (matching CI/Pages, which set `ruby-version: '3.1'` in
`.github/workflows/ci.yml` and `.github/workflows/pages.yml`) and `.nvmrc`
pins Node 18 for the `scripts/check-*.js` checks and the smoke test. Install
the pinned versions with your version manager before the first
`bundle install` — e.g. `nvm use` for Node, and `rbenv install`/`mise install
ruby@3.1` for Ruby (mise reads both files when its idiomatic version files are
enabled for `ruby`/`node`; nvm and rbenv read them directly). Note the `csv`
gem in the `Gemfile` is a local-build-only shim for Ruby ≥3.4, where `csv`
left the standard library that Jekyll 3.9 requires — on the pinned Ruby 3.1
`csv` is still stdlib (see the comment in the `Gemfile`).

Run the link check before and after any page move — the failure count must not increase:

```bash
bundle exec htmlproofer _site --disable-external --swap-urls '^/interactive-courses:' \
  --ignore-empty-alt --no-enforce-https
```

And the content linter, which enforces the conventions below (warn-only on files that
already existed before your change, fails only on new/changed files):

```bash
ruby scripts/lint-content.rb
```

Run every local check in one go with `bash scripts/check-all.sh` (add `--smoke [prefix]`
to also run the rendered-page smoke test below). One of the core checks is the
transfer-size budget: per-page html + unique local CSS/JS against the median/max
thresholds in `check-transfer-size.js` (#97 core step, post-build). Another is the
mobile-overflow sweep: it loads every built page in a real browser at a 390px
viewport and fails on any page that scrolls sideways on a phone. It is part of
`check-all.sh` (and CI) since #96; like the smoke test it needs Playwright
installed (`npm i -g playwright`, or run via `npx`), and unlike the smoke test
it is not opt-in — `node scripts/check-mobile-overflow.js [prefix]` runs it
standalone.

The rendered-page smoke test loads every built guide in a real browser and fails on
console errors and blank canvases. In CI the `smoke-canary` job
(`.github/workflows/ci.yml`) runs it on 16 fixed prefixes (one real-canvas part
per series); the full run remains a local dev aid:

```bash
node scripts/smoke-guides.js                 # every guide page
node scripts/smoke-guides.js math/statistics  # only pages under this prefix
```

CI (`.github/workflows/ci.yml`) runs the build, the internal link check and the linter on
every push and PR. `.github/workflows/pages.yml` builds and deploys the site.

## Adding content

Almost nothing structural is written by hand in a page — `_data/` is the source of truth
(see `CLAUDE.md` for the full map). Use the scaffolding scripts rather than copy-pasting
an existing page:

| To add... | Run |
|---|---|
| A part to an existing guide series | `scripts/new-part.sh <series_id> <slug>` |
| A brand-new guide series | `scripts/new-series.sh <section> <series_id>` |

Each writes from a template in `_templates/` and leaves `REPLACE_*` placeholders for you
to fill in, and never edits an existing *page*. The two scripts do touch existing YAML,
though: `new-part.sh` appends the new part's entry to `_data/series/<series_id>.yml`
(plain append — it does not rewrite existing entries), and `new-series.sh` rewrites
`_data/sections.yml` through a YAML round-trip to register the series (which can
reformat comments/quoting elsewhere in the file — diff it before committing).

New guide pages should build on the guide kit — `_includes/guide-head.html`,
`_includes/guide-footer.html`, `assets/css/guide.css`, `assets/js/guide-core.js`,
`assets/js/guide-math.js`, `assets/js/guide-plot3d.js`, `assets/js/guide-quiz.js` —
rather than pasting a new
`<style>`/`<script>` block. See `CLAUDE.md` for the full architecture.

## Cross-repo sync

The companion repo's homepage reads `_data/guide_index.yml`, which is generated from this
repo. After adding, removing or renaming a part here, run this in a `denimpatel/AI`
checkout and commit the result:

```bash
ruby scripts/sync-guides.rb /path/to/interactive-courses
```

See `CLAUDE.md` for everything else: the page shapes, the `{% raw %}` gotchas,
`baseurl`/`relative_url` rules, the cross-repo link rules and front-matter conventions.
