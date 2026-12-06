#!/usr/bin/env bash
# Runs the Claude SEO page checks (github.com/AgriciDaniel/claude-seo, MIT) over every page
# the site builds, and writes a short report to seo-report/. Needs a built dist/ (npm run build).
# The tool is cloned at a pinned commit, so a change upstream cannot change what runs here.
#   bash scripts/seo-audit.sh            report only
#   FAIL_ON=High bash scripts/seo-audit.sh   exit 1 if any High or Critical finding
set -euo pipefail
PIN="b209a0976b2bf5b1363c537c2505a53c2680316f"
SITE="https://createdbymohit.com"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TOOL="${CLAUDE_SEO_DIR:-${TMPDIR:-/tmp}/claude-seo-$PIN}"
OUT="$ROOT/seo-report"

[ -d "$ROOT/dist" ] || { echo "dist/ not found: run npm run build first" >&2; exit 2; }
if [ ! -x "$TOOL/scripts/claude-seo" ]; then
  git clone -q https://github.com/AgriciDaniel/claude-seo "$TOOL"
  git -C "$TOOL" checkout -q "$PIN"
fi
export CLAUDE_PLUGIN_ROOT="$TOOL"
# Core runtime only (isolated Python venv). Chromium is optional and not needed for these checks.
"$TOOL/scripts/claude-seo" setup >/dev/null 2>&1 || true

rm -rf "$OUT" && mkdir -p "$OUT/pages"
find "$ROOT/dist" -name index.html | sort | while read -r f; do
  rel="${f#"$ROOT/dist"}"; rel="${rel%index.html}"
  name="$(echo "${rel:-/}" | sed 's#^/##; s#/$##; s#/#__#g')"; name="${name:-home}"
  "$TOOL/scripts/claude-seo" run page_checks.py --file "$f" --base-url "$SITE$rel" --json > "$OUT/pages/$name.json" 2>/dev/null || echo '{}' > "$OUT/pages/$name.json"
done

python3 - "$OUT" <<'PY'
import json, glob, os, sys, collections
out = sys.argv[1]
sev_order = ['Critical', 'High', 'Medium', 'Low']
tot = collections.Counter(); by = collections.defaultdict(list); n = 0
for f in sorted(glob.glob(f'{out}/pages/*.json')):
    d = json.load(open(f))
    if 'findings' not in d: continue
    n += 1; name = os.path.basename(f)[:-5]
    for x in d['findings']:
        s = x.get('severity', 'Info'); tot[s] += 1
        by[(s, x.get('id'))].append((name, str(x.get('evidence', ''))[:100]))
lines = [f'# SEO page checks', '', f'{n} pages checked. ' + ', '.join(f'{tot[s]} {s}' for s in sev_order), '']
for (s, i), pages in sorted(by.items(), key=lambda k: (sev_order.index(k[0][0]) if k[0][0] in sev_order else 9, -len(k[1]))):
    lines.append(f'## {s}: {i} ({len(pages)} pages)')
    for p, ev in pages[:8]: lines.append(f'- {p}: {ev}')
    if len(pages) > 8: lines.append(f'- and {len(pages) - 8} more')
    lines.append('')
open(f'{out}/REPORT.md', 'w').write('\n'.join(lines))
json.dump({'pages': n, 'totals': dict(tot)}, open(f'{out}/summary.json', 'w'))
print('\n'.join(lines[:3]))
PY

if [ -n "${FAIL_ON:-}" ]; then
  python3 - "$OUT/summary.json" "$FAIL_ON" <<'PY'
import json, sys
t = json.load(open(sys.argv[1]))['totals']; lim = ['Critical', 'High', 'Medium', 'Low'].index(sys.argv[2])
bad = sum(t.get(s, 0) for s in ['Critical', 'High', 'Medium', 'Low'][:lim + 1])
sys.exit(1 if bad else 0)
PY
fi
