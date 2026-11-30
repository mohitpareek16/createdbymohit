// Regenerates the 1200x627 social preview images in public/og. Run: node scripts/make-og.mjs
import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const font = resolve('public/fonts/schibsted-grotesk-latin.woff2')
const CARDS = [
  ['home', 'Find the problem. Build the fix.', 'A professional team that knows what to build and what not to. Websites, tools and automations that fix what slows your business down.', 'Free 30-minute problem call'],
  ['booking', 'Book a 30-minute problem call', 'Tell us what keeps going wrong. We’ll look at how the work moves today and suggest a next step.', 'Free · 30 minutes · online'],
  ['checklist', 'Where do your hours go?', 'Five places to check for lost time, before you hire or buy new software.', 'Free checklist'],
  ['case', 'Built around how the team works', 'Why we chose a custom admin for one team’s editing and visitor journey data.', 'Case study'],
]
const page = (t, d, tag) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:SG;src:url("file://${font}") format("woff2");font-weight:400 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:627px;background:#F3F6F0;color:#0A0F0B;font-family:SG,system-ui,sans-serif;position:relative;overflow:hidden}
.wrap{position:absolute;inset:60px 72px;display:flex;flex-direction:column;justify-content:space-between}
.logo{font-weight:700;font-size:34px;letter-spacing:-.04em}.logo b{color:#15803D}
h1{font-weight:800;font-size:92px;line-height:.96;letter-spacing:-.04em;max-width:13ch}
p{font-size:30px;line-height:1.35;color:#343D35;max-width:34ch;margin-top:26px}
.tag{display:inline-block;background:#15803D;color:#fff;padding:13px 22px;border-radius:99px;font-size:24px;font-weight:600}
</style><div class="wrap"><div class="logo">createdby<b>mohit</b></div><div><h1>${t}</h1><p>${d}</p></div><div><span class="tag">${tag}</span></div></div>`

mkdirSync('public/og', { recursive: true })
const b = await chromium.launch()
const pg = await b.newPage({ viewport: { width: 1200, height: 627 } })
for (const [slug, t, d, tag] of CARDS) {
  writeFileSync('/tmp/og-card.html', page(t, d, tag))
  await pg.goto('file:///tmp/og-card.html')
  await pg.evaluate(() => document.fonts.ready)
  await pg.screenshot({ path: `public/og/${slug}.png` })
}
await b.close()
console.log('wrote', CARDS.length, 'images')
