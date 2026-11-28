import { PILLARS, PROBLEMS } from '../../data/studio'

export default function Belief() {
  return (
    <section className="q" id="belief" aria-labelledby="belief-head">
      <div className="container q__grid">
        <div className="q__head">
          <h2 id="belief-head">What does the studio do?</h2>
          <p className="lead">A business doesn’t always need another tool. Sometimes it needs a better process, a connected system or an easier experience. We find out which before we build anything.</p>
        </div>
        <div>
          <p className="muted" style={{ marginBottom: 'var(--space-md)' }}>Founders usually arrive with one of these:</p>
          <ul className="problems">{PROBLEMS.map(p => <li key={p}>{p}</li>)}</ul>
          <div className="rows">
            {PILLARS.map(p => (
              <div key={p.key} className="row">
                <h3>{p.key}</h3>
                <div style={{ display: 'grid', gap: 'var(--space-xs)' }}>
                  <p style={{ color: 'var(--color-ink)' }}>{p.title}</p>
                  <p>{p.body}</p>
                  <p className="small">{p.items.join(', ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
