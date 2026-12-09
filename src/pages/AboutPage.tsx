import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'

const PRINCIPLES = [
  { t: 'Start with your business, not the software', d: 'We sit with you, learn how the work really moves today and see the flow as it is, before we suggest anything.' },
  { t: 'Production level, not a prototype', d: 'We build with AI to move faster, then deal with what AI gets wrong: security, servers and everything that matters once real customers use it.' },
  { t: 'Nothing that looks like generic AI', d: 'Every design is researched and made for your business, so it does not look like every other AI-made site.' },
  { t: 'Honest about what not to build', d: 'Sometimes a better process or a ready-made tool is the right fix. We say so, even when it means a smaller project.' },
]

export default function AboutPage() {
  return (
    <main>
      <SEO title="About CreatedByMohit | Who we are and how we think" description="We solve business problems that nobody has rethought in 10 to 15 years. Meet the team and see how we work." canonical="/about" image="https://createdbymohit.com/team/team.webp" />
      <Nav />
      <section className="ab-hero" aria-labelledby="ab-h">
        <div className="cw ab-hero__grid">
          <div>
            <h1 id="ab-h">We solve business problems nobody has rethought in 10 to 15 years.</h1>
            <p className="sub" style={{ marginTop: 22 }}>Most businesses still run the way they did a decade ago, with the same workarounds. We find those problems and bring them up to date, with today’s tools and a team that does the work.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
              <Link to="/booking" className="btn btn--primary">Book a 30-minute call</Link>
              <Link to="/#work" className="btn">See our work</Link>
            </div>
          </div>
          <figure className="ab-founder">
            <img src="/team/mohit.webp" alt="Mohit Pareek, founder of CreatedByMohit" width={1000} height={1000} />
            <figcaption><b>Mohit Pareek</b><span>Founder</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="sec ab-team" aria-labelledby="ab-team-h">
        <div className="cw">
          <h2 id="ab-team-h" className="h2">The team behind the work.</h2>
          <p className="sub">Designers, developers and researchers working on each project together, led by Mohit Pareek. You talk to the people who do the work.</p>
          <img className="ab-team__img" src="/team/team.webp" alt="The CreatedByMohit team standing together outdoors" width={1600} height={1087} loading="lazy" decoding="async" />
        </div>
      </section>

      <section className="sec" aria-labelledby="ab-how-h">
        <div className="cw">
          <h2 id="ab-how-h" className="h2">How we think.</h2>
          <ul className="ab-pr">
            {PRINCIPLES.map((p, i) => (
              <li key={p.t}><span aria-hidden>0{i + 1}</span><h3>{p.t}</h3><p>{p.d}</p></li>
            ))}
          </ul>
          <div className="ab-cta">
            <p>Have a problem that keeps getting worked around?</p>
            <Link to="/booking" className="btn btn--primary">Tell us about it</Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
