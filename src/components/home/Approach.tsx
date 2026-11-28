import { APPROACH } from '../../data/studio'

export default function Approach() {
  return (
    <section className="q q--band" id="approach" aria-labelledby="approach-head">
      <div className="container">
        <div className="q__head" style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 id="approach-head">How does a project run?</h2>
          <p className="lead">Five steps, in this order, every time. Skipping the first two is how most software ends up unused.</p>
        </div>
        <ol className="steps">
          {APPROACH.map(s => (
            <li key={s.n}>
              <h3>{s.title}</h3>
              <p><strong>{s.line}</strong></p>
              <p className="muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
