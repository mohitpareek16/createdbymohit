import { Link } from 'react-router-dom'
import ArticleCover from './ArticleCover'
import { getAllPosts } from '../../data/blog'
import { ARTICLE_CATEGORIES } from '../../data/studio'

type Post = ReturnType<typeof getAllPosts>[number]

export function ArticleCard({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="art-card" style={{ display: 'grid', gap: 'var(--space-sm)' }}>
      <ArticleCover post={post} />
      <p className="label" style={{ marginTop: 'var(--space-xs)' }}>{post.category}, {post.readTime}</p>
      <h3>{post.title}</h3>
      <p className="muted">{post.subtitle}</p>
    </Link>
  )
}

export default function Insights() {
  const posts = getAllPosts()
  const latest = ARTICLE_CATEGORIES.map(c => posts.find(p => p.category === c)).filter((p): p is Post => !!p)
  return (
    <section className="q" id="insights" aria-labelledby="insights-head">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
          <div className="q__head">
            <h2 id="insights-head">What are you writing about?</h2>
            <p className="lead">AI, design and the operational problems founders actually run into.</p>
          </div>
          <Link to="/blog" className="btn">All articles</Link>
        </div>
        <ul className="rows" style={{ listStyle: 'none' }}>
          {latest.map(p => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`} className="row ins-row">
                <div className="small">{p.category}<br />{p.readTime}</div>
                <div style={{ display: 'grid', gap: 'var(--space-xs)' }}>
                  <h3>{p.title}</h3>
                  <p className="muted">{p.subtitle}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <style>{`.ins-row:hover h3 { text-decoration: underline; text-decoration-color: var(--color-accent); text-decoration-thickness: 1px; text-underline-offset: 0.18em; }`}</style>
    </section>
  )
}
