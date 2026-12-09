#!/usr/bin/env bash
# Daily SEO run: snapshot + history on the seo-data branch + dashboard page.
#   bash scripts/seo-daily.sh /path/to/dashboard.html
# History lives on its own branch (seo-data), so it never changes the live site.
set -euo pipefail
OUT="${1:?usage: seo-daily.sh dashboard.html}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WT="${TMPDIR:-/tmp}/seo-data-wt"
cd "$ROOT"
rm -rf "$WT"; git worktree prune
if git ls-remote --exit-code --heads origin seo-data >/dev/null 2>&1; then
  git fetch -q origin seo-data
  git worktree add -q -B seo-data "$WT" origin/seo-data
else
  git worktree add -q --detach "$WT" HEAD
  git -C "$WT" checkout -q --orphan seo-data
  git -C "$WT" rm -rq --cached . >/dev/null 2>&1 || true
  find "$WT" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
  printf '# SEO history\n\nDaily snapshots written by scripts/seo-daily.sh. Not part of the website.\n' > "$WT/README.md"
fi
node "$ROOT/scripts/seo-daily.mjs" "$WT/history.json"
node "$ROOT/scripts/seo-dashboard.mjs" "$WT/history.json" "$OUT"
cd "$WT"
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="${GIT_AUTHOR_NAME:-seo-bot}" -c user.email="${GIT_AUTHOR_EMAIL:-seo-bot@users.noreply.github.com}" commit -q -m "SEO snapshot $(date -u +%F)"
  git push -q origin seo-data
fi
cd "$ROOT"; git worktree remove --force "$WT"
