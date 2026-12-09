// Daily SEO snapshot: is the live site healthy, and (if a Bing key is set) what Bing reports.
//   node scripts/seo-daily.mjs history.json
// Appends or replaces today's entry in history.json and prints it. Uses curl so it works behind a proxy.
// Env: BING_WEBMASTER_API_KEY (optional). Never prints or stores the key.
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const SITE = 'https://createdbymohit.com'
const file = process.argv[2]
if (!file) { console.error('usage: seo-daily.mjs history.json'); process.exit(2) }

const curl = (url, extra = []) => spawnSync('curl', ['-s', '--max-time', '25', ...extra, url], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).stdout || ''
const status = url => Number(curl(url, ['-o', '/dev/null', '-w', '%{http_code}'])) || 0

// ── Health
const core = ['/', '/robots.txt', '/sitemap.xml', '/rss.xml', '/llms.txt', '/blog']
const coreBad = core.filter(p => status(SITE + p) !== 200)
const urls = [...curl(`${SITE}/sitemap.xml`).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
const bad = urls.filter(u => status(u) !== 200)
const ttfb = Number(curl(SITE + '/', ['-o', '/dev/null', '-w', '%{time_starttransfer}'])) || null
const health = { sitemap_urls: urls.length, non_200: bad.length, core_failing: coreBad, ttfb_s: ttfb, bad_urls: bad.slice(0, 10) }

// ── Bing (real data, only if a key exists)
let bing = null
const key = process.env.BING_WEBMASTER_API_KEY
if (key) {
  const api = (m, extra = '') => {
    const out = curl(`https://ssl.bing.com/webmaster/api.svc/json/${m}?apikey=${encodeURIComponent(key)}&siteUrl=${encodeURIComponent(SITE + '/')}${extra}`)
    try { return JSON.parse(out) } catch { return null }
  }
  const day = s => (typeof s === 'string' && /\/Date\((\d+)/.test(s) ? new Date(Number(s.match(/\/Date\((\d+)/)[1])).toISOString().slice(0, 10) : null)
  const traffic = api('GetRankAndTrafficStats')
  const queries = api('GetQueryStats')
  if (traffic && Array.isArray(traffic.d)) {
    const rows = traffic.d.map(r => ({ date: day(r.Date), clicks: r.Clicks ?? 0, impressions: r.Impressions ?? 0 })).filter(r => r.date).sort((a, b) => a.date.localeCompare(b.date))
    const last = rows.slice(-28)
    bing = { clicks_28d: last.reduce((s, r) => s + r.clicks, 0), impressions_28d: last.reduce((s, r) => s + r.impressions, 0), last_data_date: rows.at(-1)?.date ?? null, series: rows.slice(-60) }
    if (queries && Array.isArray(queries.d)) {
      const byQ = new Map()
      for (const r of queries.d) {
        const q = r.Query; if (!q) continue
        const e = byQ.get(q) || { query: q, impressions: 0, clicks: 0, pos: [] }
        e.impressions += r.Impressions ?? 0; e.clicks += r.Clicks ?? 0
        if (typeof r.AvgImpressionPosition === 'number') e.pos.push(r.AvgImpressionPosition)
        byQ.set(q, e)
      }
      bing.top_queries = [...byQ.values()].sort((a, b) => b.impressions - a.impressions).slice(0, 15)
        .map(e => ({ query: e.query, impressions: e.impressions, clicks: e.clicks, avg_position: e.pos.length ? Math.round((e.pos.reduce((a, b) => a + b, 0) / e.pos.length) * 10) / 10 : null }))
    }
  } else bing = { error: 'Bing did not return data (check the key, and that the site is added in Bing Webmaster Tools)' }
}

const today = new Date().toISOString().slice(0, 10)
const history = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
const entry = { date: today, health, bing }
const i = history.findIndex(h => h.date === today)
if (i >= 0) history[i] = entry; else history.push(entry)
writeFileSync(file, JSON.stringify(history.slice(-400), null, 1) + '\n')
console.log(JSON.stringify({ date: today, health: { ...health, bad_urls: undefined }, bing: bing && !bing.error ? { clicks_28d: bing.clicks_28d, impressions_28d: bing.impressions_28d, last_data_date: bing.last_data_date, top: bing.top_queries?.slice(0, 5) } : bing }, null, 1))
