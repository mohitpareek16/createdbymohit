import { Link } from 'react-router-dom'
import { getAllWebsites, type WebsiteProject } from '../../data/websites'
import { FEATURED_SLUGS, SUPPORTING_SLUGS } from '../../data/studio'

const ALL = getAllWebsites()
const pick = (slugs: string[]) => slugs.map(s => ALL.find(p => p.slug === s)).filter((p): p is WebsiteProject => !!p)
const INDEX = pick([...FEATURED_SLUGS, ...SUPPORTING_SLUGS])
const ALSO = ALL.filter(p => !FEATURED_SLUGS.includes(p.slug) && !SUPPORTING_SLUGS.includes(p.slug))

function Entry({ p, open }: { p: WebsiteProject; open: boolean }) {
  return (
    <details open={open}>
      <summary>
        <span className="index__name">{p.title}</span>
        <span className="index__meta">{p.category}, {p.industry}</span>
        <span className="index__year">{p.year}</span>
        <span className="index__sign" aria-hidden />
      </summary>
      <div className="case">
        <div className="crop crop--sheet sheet" aria-hidden>
          <span className="small">{p.domain}</span>
          <span className="sheet__name">{p.title}</span>
          <span className="sheet__swatch" style={{ background: p.accentColor }} />
        </div>
        <div style={{ display: 'grid', gap: 'var(--space-lg)', alignContent: 'start' }}>
          <dl>
            <div><dt>The business</dt><dd>{p.description}</dd></div>
            <div><dt>What we did</dt><dd>{p.what}</dd></div>
          </dl>
          <div className="case__links">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="link">Visit {p.domain}</a>
            <Link to={`/work/site/${p.slug}`} className="link">Read the project notes</Link>
          </div>
        </div>
      </div>
    </details>
  )
}

export default function Work() {
  return (
    <section className="q rule-top" id="work" aria-labelledby="work-head">
      <div className="container">
        <div className="q__head" style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 id="work-head">What have you built?</h2>
          <p className="lead">{ALL.length} websites and digital products for founders, brands and organisations in India and abroad. Open any of them.</p>
        </div>
        <div className="index">
          {INDEX.map((p, i) => <Entry key={p.slug} p={p} open={i === 0} />)}
        </div>
        <div className="also">
          <h3>Also built</h3>
          <ul>
            {ALSO.map(p => (
              <li key={p.slug}><a href={p.url} target="_blank" rel="noopener noreferrer" className="link">{p.title}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
