import { useState } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { getAllPosts } from '../data/blog'
import { ARTICLE_CATEGORIES } from '../data/studio'
import { ArticleCard } from '../components/home/Insights'

const ALL = 'All'

export default function BlogList() {
  const posts = getAllPosts()
  const [cat, setCat] = useState<string>(ALL)
  const shown = cat === ALL ? posts : posts.filter(p => p.category === cat)

  return (
    <main>
      <SEO
        title="Insights: AI, design and business problem solving | CreatedByMohit"
        description="Practical articles on AI automation, digital product design and fixing the operational problems that slow growing businesses down."
        canonical="/blog"
      />
      <Nav />
      <section className="proof bl-hero" aria-labelledby="bl-head">
        <div className="container">
          <h1 id="bl-head" style={{ maxWidth: '14ch' }}>Ideas worth putting into practice</h1>
          <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>Notes on AI, design and the operational problems founders actually run into.</p>
          <div role="tablist" aria-label="Filter by category" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)', marginTop: 'var(--space-xl)' }}>
            {[ALL, ...ARTICLE_CATEGORIES].map(c => {
              const active = c === cat
              const count = c === ALL ? posts.length : posts.filter(p => p.category === c).length
              return (
                <button key={c} type="button" role="tab" aria-selected={active} onClick={() => setCat(c)} className={`chip bl-tab${active ? ' is-active' : ''}`}>
                  {c} <span style={{ opacity: 0.6, marginLeft: 'var(--space-xs)' }}>{count}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>
      <section className="q" aria-label="Articles">
        <div className="container bl-grid">
          {shown.map(p => <ArticleCard key={p.slug} post={p} />)}
        </div>
      </section>
      <Footer />
      <style>{`
        .bl-hero { padding-block: var(--space-3xl) var(--space-2xl); border-bottom: var(--rule-hair) solid var(--color-rule); }
        .bl-tab { cursor: pointer; font: inherit; font-size: var(--text-sm); min-height: 40px; }
        .bl-tab:hover { background: var(--color-paper-2); }
        .bl-tab:active { transform: translateY(1px); }
        .bl-tab.is-active { background: var(--color-ink); color: var(--color-paper); border-color: var(--color-ink); }
        .bl-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2xl) var(--gap-columns); }
        @media (max-width: 960px) { .bl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) { .bl-grid { grid-template-columns: 1fr; } }
      `}</style>
    </main>
  )
}
