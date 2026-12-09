import { Fragment, type ReactNode } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import ArticleCover from '../components/home/ArticleCover'
import NotFound from './NotFound'
import { SOCIALS } from '../data/studio'
import { ArticleCard } from '../components/home/Insights'
import { getPost, getAllPosts } from '../data/blog'
import imageSizes from '../data/image-sizes.json'
const SIZES = imageSizes as Record<string, { w: number; h: number }>
import { formatDate } from '../lib/posts'

function BackArrow() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 9H3M8 4L3 9l5 5" /></svg>
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} style={{ color: 'var(--ink)', fontWeight: 600 }}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const external = /^https?:/.test(link[2])
      return external
        ? <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>
        : <Link key={i} to={link[2]}>{link[1]}</Link>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    return <Fragment key={i}>{part}</Fragment>
  })
}

function Body({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.trim().split('\n\n').map((block, i) => {
        if (block.startsWith('## ')) return <h2 key={i}>{block.slice(3)}</h2>
        if (block.startsWith('### ')) return <h3 key={i}>{block.slice(4)}</h3>
        if (block.startsWith('```')) return <pre key={i}><code>{block.replace(/^```\w*\n?/, '').replace(/\n?```$/, '')}</code></pre>
        const img = block.match(/^!\[([^\]]*)\]\(([^)]+)\)(?:\n(.+))?$/)
        if (img) return (
          <figure key={i}>
            <img src={img[2]} alt={img[1]} loading="lazy" decoding="async" width={SIZES[img[2]]?.w} height={SIZES[img[2]]?.h} />
            {img[3] && <figcaption>{inline(img[3])}</figcaption>}
          </figure>
        )
        const lines = block.split('\n')
        if (lines.every(l => l.startsWith('- '))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
        if (lines.every(l => /^\d+\.\s/.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\.\s/, ''))}</li>)}</ol>
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>
      })}
    </div>
  )
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const post = getPost(slug ?? '')
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 40 })

  if (!post) return <NotFound />

  const all = getAllPosts()
  const related = [...all.filter(p => p.slug !== post.slug && p.category === post.category), ...all.filter(p => p.slug !== post.slug && p.category !== post.category)].slice(0, 3)
  return (
    <main>
      <SEO title={`${post.title} | CreatedByMohit`} description={post.subtitle} canonical={`/blog/${post.slug}`} type="article" image={`https://createdbymohit.com${post.cover ? post.cover.replace(/\.svg$/, '-og.png') : '/og/home.png'}`} />
      <motion.div aria-hidden style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 2, background: 'var(--red)', transformOrigin: '0 50%', zIndex: 60, scaleX }} />
      <Nav />

      <article style={{ paddingTop: 'clamp(120px, 14vw, 160px)' }}>
        <div className="wrap backbar" style={{ maxWidth: 900 }}>
          <Link to="/blog" className="backbtn"><BackArrow />All articles</Link>
        </div>
        <header className="wrap" style={{ maxWidth: 900 }}>
          <h1 className="font-display" style={{ fontSize: 'clamp(42px, 6vw, 84px)', lineHeight: 1, letterSpacing: '-0.03em', marginTop: 18 }}>{post.title}</h1>
          <p style={{ fontSize: 'clamp(18px, 1.8vw, 22px)', lineHeight: 1.55, color: 'var(--ink-soft)', marginTop: 20, maxWidth: '46ch' }}>{post.subtitle}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 28 }}>
            <img src="/team/mohit-avatar.webp" alt="" width={40} height={40} style={{ width: 40, height: 40, borderRadius: 99, objectFit: 'cover', objectPosition: 'top' }} />
            <div>
              <p style={{ fontSize: 14.5, fontWeight: 500 }}>Mohit Pareek</p>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)' }}>{post.category}, {post.readTime}, <time dateTime={post.date}>{formatDate(post.date)}</time></p>
            </div>
          </div>
        </header>

        <div className="wrap" style={{ marginTop: 'clamp(36px, 5vw, 56px)' }}><ArticleCover post={post} large /></div>

        <div className="wrap" style={{ maxWidth: 760, marginTop: 'clamp(40px, 6vw, 72px)' }}>
          <Body text={post.body} />

          <section className="authorbox" aria-label="About the author">
            <img src="/team/mohit-avatar.webp" alt="Mohit Pareek" width={72} height={72} loading="lazy" />
            <div>
              <p className="authorbox__name">Mohit Pareek</p>
              <p className="authorbox__bio">Founder of CreatedByMohit. We solve business problems nobody has rethought in 10 to 15 years, with websites, internal tools and automations built to production level.</p>
              <p className="authorbox__links"><Link to="/about">About us</Link>{SOCIALS.filter(s => ['LinkedIn', 'Instagram', 'YouTube'].includes(s.label)).map(s => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</p>
            </div>
          </section>

          <aside style={{ marginTop: 40, padding: 'var(--space-xl)', background: 'var(--color-ink)', color: 'var(--color-paper)', borderRadius: 'var(--radius-card)' }}>
            <p className="label" style={{ color: 'var(--color-paper-3)' }}>Have a problem like this?</p>
            <p className="font-display" style={{ fontSize: 'clamp(28px, 3vw, 38px)', lineHeight: 1.1, marginTop: 12 }}>Tell us what’s slowing your business down.</p>
            <Link to="/#contact" className="btn btn--primary" style={{ marginTop: 22 }}>Discuss your problem</Link>
          </aside>
          <Link to="/blog" className="backbtn backbtn--end"><BackArrow />Back to all articles</Link>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <p className="label" style={{ marginBottom: 28 }}>Keep reading</p>
            <div className="rel-grid">{related.map(p => <ArticleCard key={p.slug} post={p} />)}</div>
          </div>
        </section>
      )}
      <Footer />

      <style>{`
        .prose { display: grid; gap: 22px; font-size: 18px; line-height: 1.75; color: var(--color-ink-2); }
        .prose h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(28px, 3vw, 36px); line-height: 1.12; letter-spacing: -0.02em; color: var(--ink); margin-top: 22px; }
        .prose ul, .prose ol { padding-left: 1.2em; display: grid; gap: 10px; }
        .prose li::marker { color: var(--red); }
        .prose h3 { font-family: var(--font-display); font-weight: 400; font-size: clamp(24px, 2.4vw, 30px); line-height: 1.15; color: var(--ink); margin-top: 14px; }
        .prose a { color: var(--ink); text-decoration: underline; text-decoration-color: var(--red); text-underline-offset: 3px; }
        .prose code { font-family: var(--font-mono); font-size: 0.82em; background: var(--paper-2); padding: 2px 6px; border-radius: 6px; color: var(--ink); overflow-wrap: anywhere; }
        .prose pre { background: var(--ink); color: var(--paper); border-radius: 12px; padding: 16px 18px; overflow-x: auto; font-size: 14px; line-height: 1.6; }
        .prose pre code { background: none; color: inherit; padding: 0; font-size: 14px; }
        .prose figure { margin: 10px 0 6px; }
        .prose figure img { width: 100%; height: auto; border-radius: 14px; border: 1px solid var(--rule); background: var(--paper-2); }
        .prose figcaption { font-size: 13.5px; line-height: 1.5; color: var(--ink-faint); margin-top: 10px; }
        .rel-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(24px, 3vw, 40px); }
        @media (max-width: 860px) { .rel-grid { grid-template-columns: 1fr; } }
      `}</style>
    </main>
  )
}
