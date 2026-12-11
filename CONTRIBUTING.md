# Contributing

Thanks for helping improve these guides. This page covers setup, checks, and
the conventions that trip people up. For the full architecture see
[CLAUDE.md](CLAUDE.md); for the site overview see [README.md](README.md).

## Prerequisites

Toolchain versions are pinned at the repo root: `.ruby-version` pins Ruby 3.1
(the version CI and GitHub Pages use) and `.nvmrc` pins Node 18 (for the
`scripts/check-*.js` checks and the smoke test). Install the pinned versions
with your version manager before the first `bundle install` — e.g.
`mise install ruby@3.1` and `mise install node@18`, `rbenv install`, or
`nvm use` for Node. (mise reads both pins when its idiomatic version files are
enabled for `ruby`/`node`; nvm and rbenv read them directly.) If your tools
come from mise, put its shims on PATH first:

```bash
export PATH="$HOME/.local/share/mise/shims:$HOME/.local/bin:$PATH"
export LANG=C.UTF-8 LC_ALL=C.UTF-8
```

The UTF-8 export matters: Ruby may default to US-ASCII in your environment,
and the build then dies with `Invalid US-ASCII character "\xE2"` on the
site's em-dashes. GitHub Pages builds with UTF-8, so this is a local-only
concern. (`scripts/bootstrap.sh` and `scripts/check-all.sh` set it for their
own process trees, but your shell still needs it for manual commands.)

Note the `csv` gem in the `Gemfile` is a local-build-only shim for Ruby 3.4+,
where `csv` left the standard library that Jekyll 3.9 requires; on the pinned
Ruby 3.1 `csv` is still stdlib.

## Build it

On a fresh clone, one command installs the gems, builds the site, and prints
the exact next command for you:

```bash
bash scripts/bootstrap.sh
```

It checks that ruby, bundle and node are on PATH (exiting with install hints
if any is missing), warns if they differ from the pins, runs
`bundle install`, builds with the GitHub Pages flags, and prints
`bash scripts/check-all.sh` as the next step. It is idempotent — safe to
re-run.

Or do it by hand — this is what the bootstrap does:

```bash
bundle install                          # first time only
bundle exec jekyll build --safe --trace # --safe matches the Pages sandbox
bundle exec jekyll serve                # preview at http://localhost:4000/interactive-courses/
```

## Check before you open a PR

Run every local check in one go, and make sure it passes before opening a
pull request:

```bash
bash scripts/check-all.sh
```

That runs the content linter, the numerics self-checks, a Jekyll build when
`_site` is stale, and the built-site guards (inline scripts, transfer size,
mobile overflow, stylesheet
order, no external links, no `Math.random`, no raw hex, quiz correctness, and the
skip-target/theme-head checks). The transfer-size check budgets each page's
html + unique local CSS/JS against the median/max thresholds in
`check-transfer-size.js`. The mobile-overflow sweep loads every built
page at a 390px viewport in a real browser and fails on sideways scrolling;
it is a core step (needs Playwright installed, like the smoke test, but is
not behind `--smoke`). Add `--smoke [prefix]` to also load built
pages in a real browser; unscoped it is slow (~400s), so scope it, e.g.
`bash scripts/check-all.sh --smoke math/statistics`.

Two checks are also worth running on their own:

- Content lint — `ruby scripts/lint-content.rb`. It is warn-only on files
  that existed before your change and fails only on new/changed files
  (diffed against the default branch).
- Link check — run before and after any page move; the failure count must
  not increase:

```bash
bundle exec htmlproofer _site --disable-external --swap-urls '^/interactive-courses:' \
  --ignore-empty-alt --no-enforce-https
```

CI (`.github/workflows/ci.yml`) runs the build, the internal link check, the
linter, and `check-all.sh` on every push and PR.

## Adding content: `_data/` first

Almost nothing structural is written by hand in a page — `_data/` is the
source of truth. `_data/sections.yml` owns the three subjects and, per
subject, the ordered list of series ids; each `_data/series/<id>.yml` owns
its ordered part list (number, title, short label, permalink, the legacy URL
the part redirects from, blurb, and optional groupings — see `CLAUDE.md` for
the full map). The nav, the prev/next blocks, the hub card grids, the section
hubs and the homepage all follow automatically. To add a part, add its YAML
entry *and* create the page; part numbers live only in the YAML — never
restate them in a page's title or description.

Use the scaffolding scripts rather than copy-pasting an existing page. Each
writes from a template in `_templates/` and leaves `REPLACE_*` placeholders
for you to fill in; none of them edit an existing page (with one exception
noted below):

| To add... | Run |
|---|---|
| A part to an existing series | `scripts/new-part.sh <series_id> <slug>` |
| A brand-new series | `scripts/new-series.sh <section> <series_id>` |

`new-part.sh` appends the YAML entry (number = current maximum + 1) and writes
the page from `_templates/guide-part.html`; it also reports counter strings
elsewhere in the repo that mention the series by name, so you can update them
by hand. `new-series.sh` creates the series YAML and hub page and registers
the series in `_data/sections.yml` — that one rewrites the file through a
YAML round-trip and can reformat comments or quoting elsewhere in it, so diff
it before committing. New parts start with an empty quiz section; fill in
real questions before shipping the page. Build new pages on the guide kit
rather than pasting fresh style/script blocks — see `CLAUDE.md`.

### After changing a guide, sync the companion repo

`DenimPatel/AI` cannot read this repo's `_data/series` at build time, so its
homepage counters and its old-URL redirect stubs are generated from a
checkout of this repo. After adding, removing, renaming or re-permalinking
any part, run this **in the AI checkout** and commit the result there:

```bash
ruby scripts/sync-guides.rb /path/to/interactive-courses
```

That cross-repo step is a human step — it does not happen automatically from
here. Field notes, the blog and the AI record pages also live in that repo
(use `scripts/new-note.sh` there, not here).

## Conventions that bite

- **Links go through `relative_url`.** The site is served under
  `baseurl: /interactive-courses`, so a bare `href="/foo/"` will 404 in
  production. Write `{{ '/foo/' | relative_url }}` (and get URLs that JS
  needs from Liquid the same way). Guide JS is wrapped in
  `{% raw %}...{% endraw %}`, so a Liquid link inside a raw region renders
  literally — step out for that line. See `CLAUDE.md`.
- **Quote every front-matter string.** Unquoted `description:` values
  containing `": "` are invalid YAML and silently break the meta description.
- **No part numbers in pages.** Part numbers live only in
  `_data/series/*.yml`; do not restate them in a page's `title` or
  `description`. `scripts/lint-content.rb` checks both on new/changed pages.
- **Seeded randomness only.** Every stochastic demo draws through
  `Prob.rng`, never `Math.random()`, so a reload reproduces the same
  scenario.   `scripts/check-no-math-random.js` enforces this.
- **Tokens, not raw hex.** Every colour outside `theme.css`/`theme-tokens.js`
  comes from a token read at draw time (`THEME.ink()`, `css('--…') || '#…'`
  fallback chains). `scripts/check-no-raw-hex.js` fails on bare-paint hex;
  new fallback constants must be enumerated in its header.
- **Never link to the companion site.** This site is closed over itself —
  do not add links to the `DenimPatel/AI` site or repo;
  `scripts/check-no-external-links.js` fails the build on them. Citing other
  people's work is fine; reaching across to the companion repo is not —
  link to the equivalent part here, or write the sentence to stand on its
  own.
- **Never break a URL.** Guide parts keep their pre-Jekyll `legacy` URL in
  `redirect_from:`, and `jekyll-redirect-from` emits a stub there. If you
  move a part, add its old permalink to `redirect_from:`; do not try to
  redirect across repos from here (the AI repo's generated stubs cover the
  old cross-repo URLs).

## Pull request flow

One issue, one PR: keep each pull request to a single issue so reviews stay
small and focused.

1. Pick (or open) an issue and branch off `main`.
2. Make the change; scaffold with the scripts above where they apply.
3. Run `bash scripts/check-all.sh` and fix every failure.
4. Push and open a pull request against `main`, referencing the issue. CI
   runs the build, the link check, the linter and `check-all.sh` on the PR.
5. If you added, removed, renamed or re-permalinged a part, do the
   companion-repo sync step described above.
