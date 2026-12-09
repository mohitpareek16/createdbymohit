// Builds the SEO dashboard page from history.json (made by seo-daily.mjs).
//   node scripts/seo-dashboard.mjs history.json out.html
import { readFileSync, writeFileSync } from 'node:fs'
const [src, out] = process.argv.slice(2)
if (!src || !out) { console.error('usage: seo-dashboard.mjs history.json out.html'); process.exit(2) }
const h = JSON.parse(readFileSync(src, 'utf8'))
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const today = h.at(-1)
const bing = [...h].reverse().find(e => e.bing && !e.bing.error)?.bing
const delta = (a, b) => (b == null || a == null ? '' : a === b ? 'no change' : `${a > b ? '+' : ''}${a - b} vs 7 days ago`)

function line(points, { color = 'var(--acc)', label }) {
  if (points.length < 2) return `<p class="note">Not enough days yet to draw ${esc(label)}. It fills in as days pass.</p>`
  const W = 640, H = 150, P = 8
  const ys = points.map(p => p.y), max = Math.max(...ys, 1), min = Math.min(...ys, 0)
  const x = i => P + (i * (W - 2 * P)) / (points.length - 1)
  const y = v => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join(' ')
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}: from ${points[0].y} to ${points.at(-1).y}"><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(points.length - 1)}" cy="${y(points.at(-1).y)}" r="4" fill="${color}"/></svg>
<p class="axis"><span>${esc(points[0].x)}</span><span>${esc(points.at(-1).x)}</span></p>`
}

const bingBlock = bing
  ? `<section><h2>Bing: real search data</h2>
<div class="kpis"><div><b>${bing.clicks_28d}</b><span>clicks, last 28 days</span></div><div><b>${bing.impressions_28d}</b><span>times shown, last 28 days</span></div><div><b>${esc(bing.last_data_date || '')}</b><span>latest day Bing reported</span></div></div>
<h3>Clicks per day</h3>${line((bing.series || []).slice(-28).map(r => ({ x: r.date, y: r.clicks })), { label: 'Bing clicks per day' })}
<h3>Times shown per day</h3>${line((bing.series || []).slice(-28).map(r => ({ x: r.date, y: r.impressions })), { color: 'var(--ink2)', label: 'Bing impressions per day' })}
${bing.top_queries?.length ? `<h3>What people searched</h3><div class="wrap"><table><thead><tr><th>Search</th><th>Shown</th><th>Clicks</th><th>Avg position</th></tr></thead><tbody>${bing.top_queries.map(q => `<tr><td>${esc(q.query)}</td><td>${q.impressions}</td><td>${q.clicks}</td><td>${q.avg_position ?? ''}</td></tr>`).join('')}</tbody></table></div><p class="note">Position 1 is the top result. Lower is better.</p>` : '<p class="note">No searches reported yet.</p>'}
</section>`
  : `<section><h2>Bing: real search data</h2><p class="note">Not connected yet. Once the Bing Webmaster API key is added to the environment, this section shows your real clicks, impressions and the average position for each search, updated every day. Until then, this page only reports site health.</p></section>`

const rows = [...h].slice(-14).reverse().map(e => `<tr><td>${esc(e.date)}</td><td>${e.health.core_failing.length || e.health.non_200 ? `<b class="bad">${e.health.non_200 + e.health.core_failing.length} failing</b>` : 'all OK'}</td><td>${e.health.sitemap_urls}</td><td>${e.health.ttfb_s ?? ''}s</td><td>${e.bing && !e.bing.error ? `${e.bing.clicks_28d} / ${e.bing.impressions_28d}` : 'n/a'}</td></tr>`).join('')
const okNow = !today.health.core_failing.length && !today.health.non_200

const html = `<title>SEO Dashboard</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#FFFFFF;--bg2:#F5F5F4;--ink:#0B0C0C;--ink2:#3D4040;--mut:#6B6F6F;--line:#E4E4E1;--acc:#15803D;--bad:#B42318}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#08090A;--bg2:#121415;--ink:#F3F4F3;--ink2:#B6BEBA;--mut:#8E9894;--line:#252829;--acc:#4ADE80;--bad:#F87171;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#08090A;--bg2:#121415;--ink:#F3F4F3;--ink2:#B6BEBA;--mut:#8E9894;--line:#252829;--acc:#4ADE80;--bad:#F87171;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:40px 80px}
main{max-width:760px;margin:0 auto}h1{font-size:clamp(28px,6vw,42px);line-height:1.05;letter-spacing:-.03em;margin:0 0 6px}h2{font-size:24px;letter-spacing:-.02em;margin:0 0 12px}h3{font-size:15px;color:var(--mut);margin:22px 0 4px;font-weight:600}
section{margin-top:40px;padding-top:28px;border-top:1px solid var(--line)}.sub{color:var(--mut);margin:0 0 20px}
.status{display:inline-flex;gap:8px;align-items:center;padding:6px 12px;border-radius:99px;background:var(--bg2);font-weight:600}.dot{width:10px;height:10px;border-radius:50%;background:var(--acc)}.dot.bad{background:var(--bad)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:8px 0}.kpis div{background:var(--bg2);border-radius:14px;padding:14px 16px;min-width:0}.kpis b{display:block;font-size:30px;letter-spacing:-.03em;line-height:1.1}.kpis span{color:var(--mut);font-size:14px}
svg{width:100%;height:auto;display:block}.axis{display:flex;justify-content:space-between;color:var(--mut);font-size:12px;margin:2px 0 0}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14.5px}th,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);white-space:nowrap}th{color:var(--mut);font-weight:600}td:first-child{white-space:normal}.bad{color:var(--bad)}.note{color:var(--mut);font-size:14px}
</style>
<main>
<h1>SEO dashboard</h1>
<p class="sub">createdbymohit.com · updated ${esc(today.date)}</p>
<p><span class="status"><i class="dot${okNow ? '' : ' bad'}"></i>${okNow ? 'Site healthy: every page loads' : 'Something is failing, see below'}</span></p>
<div class="kpis"><div><b>${today.health.sitemap_urls}</b><span>pages in the sitemap</span></div><div><b>${today.health.non_200 + today.health.core_failing.length}</b><span>pages failing today</span></div><div><b>${today.health.ttfb_s ?? 'n/a'}s</b><span>homepage first response</span></div></div>
${today.health.bad_urls?.length ? `<p class="bad">Failing: ${today.health.bad_urls.map(esc).join(', ')}</p>` : ''}
<h3>Pages failing, by day</h3>${line(h.slice(-30).map(e => ({ x: e.date, y: e.health.non_200 + e.health.core_failing.length })), { color: 'var(--bad)', label: 'Failing pages per day' })}
${bingBlock}
<section><h2>Last 14 days</h2><div class="wrap"><table><thead><tr><th>Day</th><th>Site</th><th>Pages</th><th>Response</th><th>Bing clicks / shown (28d)</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="note">Google rankings are not shown here. They need the Google Search Console connection, which is not set up. Bing is real, measured data.</p></section>
</main>`
writeFileSync(out, html)
console.log(`wrote ${out}: ${h.length} days`)
