import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://createdbymohit.com'
const DIST = 'dist'
const template = readFileSync(join(DIST, 'index.html'), 'utf8')

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const pages = [
  { path: '/call', title: 'Book a 30-minute problem call', description: 'Tell me what keeps going wrong. We’ll look at how the work moves today and I’ll suggest a next step.', image: '/og/call.png' },
  { path: '/checklist', title: 'Free checklist: Where do your hours go?', description: 'Five places to check for lost time, before you hire or buy new software.', image: '/og/checklist.png' },
  { path: '/case-studies/custom-admin', title: 'Case study: Built around how the team works', description: 'Why we chose a custom admin for one team’s editing and visitor journey data, and what that choice involves.', image: '/og/case.png', type: 'article' },
  { path: '/blog', title: 'Insights: AI, design and business problem solving', description: 'Practical articles on AI automation, digital product design and fixing the operational problems that slow growing businesses down.' },
]

const unquote = v => v.replace(/^["'`]|["'`]$/g, '').replace(/\\'/g, "'")
for (const file of ['src/data/blog.ts', 'src/data/articles-new.ts', 'src/data/article-agent-skills.ts']) {
  const src = readFileSync(file, 'utf8')
  const re = /slug:\s*('[^']*'|"[^"]*"),\s*title:\s*('(?:[^'\\]|\\.)*'|"[^"]*"),\s*subtitle:\s*('(?:[^'\\]|\\.)*'|"[^"]*"),[\s\S]*?cover:\s*([^,\n]*),\s*published:\s*(true|false)/g
  for (const m of src.matchAll(re)) {
    if (m[5] !== 'true') continue
    const cover = m[4].includes('cover.webp') ? '/blog/agent-skills/cover.webp' : undefined
    pages.push({ path: `/blog/${unquote(m[1])}`, title: unquote(m[2]), description: unquote(m[3]), image: cover, type: 'article' })
  }
}

function render(p) {
  const url = SITE + p.path
  const title = `${p.title} | CreatedByMohit`
  const image = SITE + (p.image ?? '/mohit-pareek.jpg')
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(p.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${p.type ?? 'website'}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(p.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(p.description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`)
  html = html.replace('</head>', `<meta name="twitter:title" content="${esc(p.title)}" />\n<meta name="twitter:description" content="${esc(p.description)}" />\n<meta name="twitter:image" content="${image}" />\n</head>`)
  return html
}

for (const p of pages) {
  const dir = join(DIST, p.path)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), render(p))
}
console.log(`prerendered meta for ${pages.length} routes`)
