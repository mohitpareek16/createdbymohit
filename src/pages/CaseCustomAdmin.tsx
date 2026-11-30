import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'

const TITLE = 'Case study: Built around how the team works'
const DESC = 'Why we chose a custom admin for one team’s editing and visitor journey data, and what that choice involves.'

const COMPARE = [
  { q: 'Fits how the team edits', a: 'The team adapts to the tool’s screens and steps', b: 'The screens follow the team’s own steps, in their order' },
  { q: 'Editing and visitor data together', a: 'Two tools, two logins, numbers copied between them', b: 'What visitors do sits next to the content it is about' },
  { q: 'Time to start', a: 'Days', b: 'Weeks: it has to be designed and built' },
  { q: 'Who looks after it', a: 'The vendor', b: 'Whoever built it, or your own developer, from documented code' },
  { q: 'Cost over time', a: 'A subscription per seat, every month', b: 'A build cost up front, then hosting and upkeep' },
]

export default function CaseCustomAdmin() {
  return (
    <main>
      <SEO title={`${TITLE} | CreatedByMohit`} description={DESC} canonical="/case-studies/custom-admin" image="https://createdbymohit.com/og/case.png" type="article" />
      <Nav />
      <section className="proof page-hero" aria-labelledby="case-head">
        <div className="container page-hero__grid">
          <div>
            <p className="small" style={{ marginBottom: 'var(--space-md)' }}><Link to="/#work" className="link">Case study</Link></p>
            <h1 id="case-head">Built around how the team works</h1>
            <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>{DESC}</p>
          </div>
          <dl className="facts" style={{ marginTop: 0, alignSelf: 'end' }}>
            <div><dt>The team</dt><dd>Edits content every day and needs to see what visitors do with it</dd></div>
            <div><dt>The choice</dt><dd>A custom admin instead of a ready-made tool</dd></div>
            <div><dt>Our part</dt><dd>Finding the problem, design, build and handover</dd></div>
          </dl>
        </div>
      </section>

      <article className="q">
        <div className="container case-body">
          <section aria-labelledby="s1">
            <h2 id="s1">The situation</h2>
            <p>The team’s day was split across tools. Content was edited in one place, and what visitors did with it, where they arrived, what they read, where they left, lived somewhere else. Answering a simple question like “did that change help?” meant exporting, copying and lining up numbers by hand.</p>
            <p>The editing steps they followed were their own, built up over time. Every ready-made tool asked them to work its way instead.</p>
          </section>

          <section aria-labelledby="s2">
            <h2 id="s2">The two options</h2>
            <div className="table-wrap">
              <table className="compare">
                <thead><tr><th scope="col">What mattered</th><th scope="col">Ready-made tools</th><th scope="col">A custom admin</th></tr></thead>
                <tbody>
                  {COMPARE.map(r => (
                    <tr key={r.q}><th scope="row">{r.q}</th><td>{r.a}</td><td>{r.b}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="s3">
            <h2 id="s3">Why custom won here</h2>
            <p>Two things tipped it. The editing workflow was the team’s advantage, not a habit to break, and the visitor journey data was only useful if it sat next to the content it described. A ready-made tool could do either one. It could not do both in the same screen without the copying the team wanted to stop.</p>
          </section>

          <section aria-labelledby="s4">
            <h2 id="s4">What that choice involves</h2>
            <ul className="checklist-plain">
              <li><strong>Time up front.</strong> It is designed and built, so it takes weeks, not an afternoon of setup.</li>
              <li><strong>Ownership.</strong> The code, the data and the accounts belong to the team, documented so another developer can pick it up.</li>
              <li><strong>Upkeep.</strong> Hosting, updates and small changes are ongoing work, planned from the start.</li>
              <li><strong>A narrow scope.</strong> It does the team’s few jobs well. Everything else stays in the tools they already use.</li>
            </ul>
            <p>Custom is not the right answer for most teams. When a ready-made tool fits how people already work, it is faster and cheaper, and we say so on the first call.</p>
          </section>

          <aside className="case-cta">
            <h2>Not sure which way your team should go?</h2>
            <p className="muted">Tell us how the work moves today. We’ll tell you honestly whether to build, buy or change the process.</p>
            <Link to="/call" className="btn btn--primary">Book a 30-minute problem call</Link>
          </aside>
        </div>
      </article>
      <Footer />
    </main>
  )
}
