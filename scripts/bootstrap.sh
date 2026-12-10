#!/usr/bin/env bash
# One-command bootstrap for a fresh clone (issue #14).
#
# Usage:
#   bash scripts/bootstrap.sh        (or ./scripts/bootstrap.sh from repo root)
#
# What it does, in order:
#   1. Checks ruby, bundle and node are on PATH; exits 1 with install
#      hints (pinned versions in .ruby-version/.nvmrc) if any is missing.
#   2. Exports LANG=C.UTF-8 LC_ALL=C.UTF-8 for its own process tree
#      (Ruby may default to US-ASCII and fail on the site's em-dashes;
#      see CLAUDE.md "UTF-8"). Your shell is unchanged: export the same
#      two variables there for manual bundle/jekyll commands.
#   3. Warns (but continues) if the ruby/node found differ from the pins.
#   4. Runs `bundle install`, then builds the site with
#      `bundle exec jekyll build --safe --trace` (the GitHub Pages flags).
#   5. Prints `bash scripts/check-all.sh` as the next step.
#
# Idempotent: safe to re-run; apart from gitignored artifacts
# (Gemfile.lock, _site/, .bundle/) it changes no tracked files.
# Exits non-zero if a prerequisite is missing or install/build fails.
# -h/--help prints this header.

set -uo pipefail

usage() {
  sed -n '2,22p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

ORIG_DIR="$(pwd)"

for arg in "$@"; do
  case "$arg" in
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "bootstrap: unknown argument: $arg (no arguments are supported; see --help)" >&2
      usage >&2
      exit 2
      ;;
  esac
done

fail() {
  echo "bootstrap: error: $1" >&2
  exit 1
}

# --- prerequisite checks (shell builtins only, so these run and report
# cleanly even when PATH is broken) --------------------------------------------
command -v ruby >/dev/null 2>&1 || fail "ruby not found on PATH. Install the pinned Ruby (see .ruby-version; CI/Pages use 3.1) with your version manager, e.g. 'mise install ruby@3.1' or 'rbenv install', make sure 'ruby -v' works, then re-run this script."
command -v bundle >/dev/null 2>&1 || fail "bundle not found on PATH. Bundler ships with Ruby: if 'ruby -v' works but 'bundle -v' does not, run 'gem install bundler', then re-run this script."
command -v node >/dev/null 2>&1 || fail "node not found on PATH. The checks in scripts/check-all.sh need the Node pinned in .nvmrc (18): install it with your version manager, e.g. 'nvm use' or 'mise install node@18', make sure 'node --version' works, then re-run this script."

# UTF-8 for this script's process tree only (see header note 2).
export LANG=C.UTF-8 LC_ALL=C.UTF-8

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)" || fail "cannot locate the repository root from ${BASH_SOURCE[0]}."
cd "$ROOT" || fail "cannot cd to repository root $ROOT."

# --- toolchain banner + non-fatal pin-mismatch warnings ----------------------
echo "==> Toolchain"
printf '    ruby:   %s\n' "$(ruby -v 2>/dev/null | head -n 1)"
printf '    bundle: %s\n' "$(bundle -v 2>/dev/null | head -n 1)"
printf '    node:   %s\n' "$(node --version 2>/dev/null | head -n 1)"

if [ -f .ruby-version ]; then
  PINNED_RUBY="$(tr -d '[:space:]' < .ruby-version)"
  FOUND_RUBY="$(ruby -v 2>/dev/null | awk '{print $2}')"
  if [ -n "$PINNED_RUBY" ] && [ -n "$FOUND_RUBY" ] && [ "${FOUND_RUBY%.*}" != "$PINNED_RUBY" ]; then
    echo "bootstrap: warning: .ruby-version pins Ruby $PINNED_RUBY but ruby on PATH is $FOUND_RUBY; continuing — install the pinned version if the build fails." >&2
  fi
fi

if [ -f .nvmrc ]; then
  PINNED_NODE="$(tr -d '[:space:]' < .nvmrc)"
  FOUND_NODE="$(node --version 2>/dev/null)"
  FOUND_NODE="${FOUND_NODE#v}"
  if [ -n "$PINNED_NODE" ] && [ -n "$FOUND_NODE" ] && [ "${FOUND_NODE%%.*}" != "$PINNED_NODE" ]; then
    echo "bootstrap: warning: .nvmrc pins Node $PINNED_NODE but node on PATH is ${FOUND_NODE%%.*}; continuing — install the pinned version if the checks fail." >&2
  fi
fi

# The printed next step must exist (issue #14 depends on #8); never point
# the user at a missing script.
[ -f scripts/check-all.sh ] || fail "scripts/check-all.sh not found in $ROOT — cannot print it as the next step. Use a revision that includes it (issue #8), then re-run this script."

# --- install + build -----------------------------------------------------------
echo "==> bundle install"
bundle install || fail "bundle install failed (see output above). Fix the error, then re-run this script — it is idempotent."

echo "==> bundle exec jekyll build --safe --trace"
bundle exec jekyll build --safe --trace || fail "Jekyll build failed (see output above). Fix the error, then re-run this script — it is idempotent."

# --- next step -------------------------------------------------------------------
echo
echo "Bootstrap complete."
echo "Next step — run every local check:"
if [ "$ORIG_DIR" = "$ROOT" ]; then
  echo "  bash scripts/check-all.sh"
else
  echo "  bash $ROOT/scripts/check-all.sh"
fi
echo "Note: LANG/LC_ALL were set only for this script; export them in your shell for manual commands (see CLAUDE.md)."

exit 0
