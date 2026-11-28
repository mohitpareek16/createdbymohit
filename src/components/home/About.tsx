import { CREDIBILITY, SOCIALS } from '../../data/studio'

export default function About() {
  return (
    <section className="q rule-top" id="about" aria-labelledby="about-head">
      <div className="container about">
        <figure className="portrait">
          <div className="crop crop--sheet portrait__frame">
            <img src="/mohit-pareek.jpg" alt="Mohit Pareek, founder of CreatedByMohit" width={800} height={1000} loading="lazy" decoding="async" />
          </div>
          <figcaption>Mohit Pareek in Jaipur</figcaption>
        </figure>
        <div style={{ minWidth: 0 }}>
          <h2 id="about-head">Who is behind it?</h2>
          <div style={{ display: 'grid', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
            <p className="lead" style={{ color: 'var(--color-ink)' }}>I’m Mohit Pareek, a designer and independent problem solver based in Jaipur, India.</p>
            <p className="muted">Over the years I’ve worked with brands, startups and creators, turning ideas into visual identities, digital products and experiences. I was always more interested in what sits behind how things look: why a process takes so long, why a product is hard to use, why the founder has to manage everything.</p>
            <p className="muted">Those questions led me to product thinking, technology, AI and automation. CreatedByMohit is the studio. I’m the person behind its thinking, and the one you’ll talk to.</p>
          </div>
          <dl className="facts">
            {CREDIBILITY.map(c => <div key={c.l}><dt>{c.v}</dt><dd>{c.l}</dd></div>)}
          </dl>
          <div className="inline-links" style={{ marginTop: 'var(--space-lg)' }}>
            {SOCIALS.map(s => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="link">{s.label}</a>)}
          </div>
        </div>
      </div>
    </section>
  )
}
