import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { buildSync } from 'esbuild'

export const SITE = 'https://createdbymohit.com'

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export async function loadTs(file) {
  const out = buildSync({ entryPoints: [file], bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' })
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'))
}

function parse(slug, raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const meta = {}
  if (m) {
    for (const line of m[1].split('\n')) {
      const i = line.indexOf(':')
      if (i < 0) continue
      let v = line.slice(i + 1).trim()
      if (v.startsWith('"') && v.endsWith('"')) { try { v = JSON.parse(v) } catch { v = v.slice(1, -1) } }
      meta[line.slice(0, i).trim()] = v
    }
  }
  return {
    slug,
    title: meta.title ?? slug,
    description: meta.description ?? '',
    category: meta.category ?? '',
    date: meta.date ?? '',
    readTime: meta.readTime ?? '',
    cover: meta.cover ?? '',
    published: meta.status === 'published',
    body: (m ? m[2] : raw).trim(),
  }
}

export function loadPosts(dir = 'content/blog') {
  return readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(f => parse(f.replace(/\.md$/, ''), readFileSync(join(dir, f), 'utf8')))
    .filter(p => p.published)
    .sort((a, b) => b.date.localeCompare(a.date))
}

function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u.startsWith('/') ? SITE + u : u}">${t}</a>`)
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
}

let SIZES = {}
try { SIZES = JSON.parse(readFileSync('src/data/image-sizes.json', 'utf8')) } catch { /* sizes are optional */ }
const dims = src => (SIZES[src] ? ` width="${SIZES[src].w}" height="${SIZES[src].h}"` : '')

export function mdToHtml(md) {
  let imgCount = 0
  return md.trim().split('\n\n').map(block => {
    if (block.startsWith('## ')) return `<h2>${inline(block.slice(3))}</h2>`
    if (block.startsWith('### ')) return `<h3>${inline(block.slice(4))}</h3>`
    if (block.startsWith('```')) return `<pre><code>${esc(block.replace(/^```\w*\n?/, '').replace(/\n?```$/, ''))}</code></pre>`
    const img = block.match(/^!\[([^\]]*)\]\(([^)]+)\)(?:\n(.+))?$/)
    if (img) return `<figure><img src="${SITE}${img[2]}" alt="${esc(img[1])}"${dims(img[2])}${imgCount++ ? ' loading="lazy"' : ''}>${img[3] ? `<figcaption>${inline(img[3])}</figcaption>` : ''}</figure>`
    const lines = block.split('\n')
    if (lines.every(l => l.startsWith('- '))) return `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`
    if (lines.every(l => /^\d+\.\s/.test(l))) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol>`
    return `<p>${lines.map(inline).join('<br>')}</p>`
  }).join('\n')
}

export function mdToText(md) {
  return md
    .replace(/```\w*\n?([\s\S]*?)```/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{2,3} /gm, '')
}

export function rfc822(iso) {
  return new Date(iso + 'T09:00:00+05:30').toUTCString()
}
