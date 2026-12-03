import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'content/blog'
const CATEGORIES = ['AI & Automation', 'Design & Digital Products', 'Business Problem Solving']
let problems = 0
const fail = (file, msg) => { problems++; console.error(`  ✗ ${file}: ${msg}`) }
const warn = (file, msg) => console.warn(`  ! ${file}: ${msg}`)

const files = readdirSync(DIR).filter(f => f.endsWith('.md'))
const seen = new Set()
for (const f of files) {
  const raw = readFileSync(join(DIR, f), 'utf8')
  const slug = f.replace(/\.md$/, '')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!m) { fail(f, 'missing frontmatter'); continue }
  const meta = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i < 0) continue
    let v = line.slice(i + 1).trim()
    if (v.startsWith('"')) { try { v = JSON.parse(v) } catch { fail(f, `bad quoting in ${line.slice(0, i)}`) } }
    meta[line.slice(0, i).trim()] = v
  }
  const body = m[2]
  const words = body.split(/\s+/).filter(Boolean).length

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(f, 'file name must be lowercase words joined by dashes')
  if (seen.has(slug)) fail(f, 'duplicate slug'); seen.add(slug)
  for (const k of ['title', 'description', 'category', 'date', 'readTime', 'status']) if (!meta[k]) fail(f, `missing ${k}`)
  if (!['draft', 'published'].includes(meta.status)) fail(f, 'status must be draft or published')
  if (meta.category && !CATEGORIES.includes(meta.category)) fail(f, `category must be one of: ${CATEGORIES.join(' | ')}`)
  if (meta.date && (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || Number.isNaN(Date.parse(meta.date)))) fail(f, 'date must be YYYY-MM-DD')
  if (meta.title && meta.title.length > 70) warn(f, `title is ${meta.title.length} characters; 60 or fewer shows fully in Google`)
  if (meta.description && (meta.description.length < 70 || meta.description.length > 160)) warn(f, `description is ${meta.description.length} characters; 70 to 160 reads best in search results`)
  if (meta.cover && !existsSync(join('public', meta.cover))) fail(f, `cover not found: public${meta.cover}`)

  if (meta.status === 'published') {
    if (words < 300) fail(f, `only ${words} words; published articles need at least 300 (800 or more ranks better)`)
    if (!/^## /m.test(body)) fail(f, 'needs at least one ## section heading')
    if (/—|–/.test(body)) warn(f, 'contains an em or en dash; use a comma, colon or full stop')
    if (/lorem ipsum|TODO|TBD|\[INSERT/i.test(body)) fail(f, 'contains placeholder text')
    for (const im of body.matchAll(/!\[[^\]]*\]\((\/[^)]+)\)/g)) if (!existsSync(join('public', im[1]))) fail(f, `image not found: public${im[1]}`)
    for (const l of body.matchAll(/(?<!!\[[^\]]*)\]\((\/blog\/[^)#.]+)\)/g)) if (!seen.has(l[1].replace('/blog/', '')) && !files.includes(l[1].replace('/blog/', '') + '.md')) fail(f, `internal link to a missing post: ${l[1]}`)
    if (!/\]\(\/(booking|checklist|#contact)\)/.test(body)) warn(f, "no call to action link (/booking, /checklist or /#contact)")
  }
}
console.log(`${files.length} posts checked, ${problems} problem${problems === 1 ? '' : 's'}`)
process.exit(problems ? 1 : 0)
