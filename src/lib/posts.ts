export type Post = {
  slug: string
  title: string
  subtitle: string
  category: string
  date: string
  readTime: string
  cover: string
  body: string
  published: boolean
}

const files = import.meta.glob('/content/blog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

function parse(slug: string, raw: string): Post {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const meta: Record<string, string> = {}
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
    subtitle: meta.description ?? '',
    category: meta.category ?? '',
    date: meta.date ?? '',
    readTime: meta.readTime ?? '',
    cover: meta.cover ?? '',
    body: (m ? m[2] : raw).trim(),
    published: meta.status === 'published',
  }
}

export const POSTS: Post[] = Object.entries(files)
  .map(([path, raw]) => parse(path.split('/').pop()!.replace(/\.md$/, ''), raw))
  .sort((a, b) => b.date.localeCompare(a.date))

export function formatDate(iso: string) {
  const d = new Date(iso + 'T00:00:00Z')
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}
