import { COMMUNITY } from '../../data/studio'
import { LINKEDIN_ARTICLES } from '../../data/linkedin-articles'

export default function Community() {
  const blocks: { title: string; body: string; href?: string; cta?: string }[] = [COMMUNITY.hosted, COMMUNITY.guest, COMMUNITY.teaching]
  return (
    <section className="q q--ink" id="community" aria-labelledby="community-head">
      <div className="container q__grid">
        <div className="q__head">
          <h2 id="community-head">Where else do you share?</h2>
          <p className="lead muted">What I learn while building: design, product thinking and practical AI, for designers, creators and founders.</p>
        </div>
        <div style={{ display: 'grid', gap: 'var(--space-2xl)' }}>
          <div className="rows">
            {blocks.map(b => (
              <div key={b.title} className="row">
                <h3>{b.title}</h3>
                <div style={{ display: 'grid', gap: 'var(--space-xs)' }}>
                  <p className="muted">{b.body}</p>
                  {b.href && <a href={b.href} target="_blank" rel="noopener noreferrer" className="link" style={{ justifySelf: 'start' }}>{b.cta}</a>}
                </div>
              </div>
            ))}
          </div>
          <div>
            <h3>Recent writing on LinkedIn</h3>
            <ul className="rows" style={{ listStyle: 'none', marginTop: 'var(--space-md)' }}>
              {LINKEDIN_ARTICLES.slice(0, 4).map(a => (
                <li key={a.id} style={{ paddingBlock: 'var(--space-sm)' }}>
                  <a href={a.linkedinUrl} target="_blank" rel="noopener noreferrer" className="link">{a.title}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
