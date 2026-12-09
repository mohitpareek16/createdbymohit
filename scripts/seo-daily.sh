#!/usr/bin/env bash
# Daily SEO run: snapshot + history + dashboard page.
#   bash scripts/seo-daily.sh /path/to/dashboard.html
# History is seo-history/history.json on the `update` branch (the repo's only working branch),
# so it never touches the live site until update is merged into main.
set -euo pipefail
OUT="${1:?usage: seo-daily.sh dashboard.html}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WT="${TMPDIR:-/tmp}/seo-update-wt"
cd "$ROOT"
rm -rf "$WT"; git worktree prune
git fetch -q origin update main
git worktree add -q --detach "$WT" origin/update
cd "$WT"
git merge -q --no-edit origin/main 2>/dev/null || git merge --abort 2>/dev/null || true
mkdir -p seo-history
node "$ROOT/scripts/seo-daily.mjs" "$WT/seo-history/history.json"
node "$ROOT/scripts/seo-dashboard.mjs" "$WT/seo-history/history.json" "$OUT"
git add -A seo-history
if ! git diff --cached --quiet; then
  git -c user.name="${GIT_AUTHOR_NAME:-seo-bot}" -c user.email="${GIT_AUTHOR_EMAIL:-seo-bot@users.noreply.github.com}" commit -q -m "SEO snapshot $(date -u +%F)"
fi
git push -q origin HEAD:refs/heads/update
cd "$ROOT"; git worktree remove --force "$WT"
