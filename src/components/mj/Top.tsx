import { getAllWebsites } from '../../data/websites'

const HEAD = ['Find the problem.', 'Build the fix.']

export function Hero() {
  let i = 0
  return (
    <section className="hero3" id="top" aria-labelledby="hero-h">
      <div className="cw hero3__grid">
        <div className="hero3__text">
          <h1 id="hero-h" aria-label={HEAD.join(' ')}>
            {HEAD.map((line, l) => (
              <span key={l} aria-hidden className="hero3__line">
                {line.split(' ').map((word, w, arr) => (
                  <span key={w} className="hero3__word">
                    {[...word].map((c, k) => <span key={k} className="ch" style={{ animationDelay: `${0.1 + (i++) * 0.024}s` }}>{c}</span>)}
                    {w < arr.length - 1 ? ' ' : null}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero3__lead">I’m Mohit, a freelance designer and builder in Jaipur. I find what slows your business down and build the fix: websites, tools and automations.</p>
          <div className="hero3__actions">
            <a href="#contact" className="btn btn--primary">Tell me your problem</a>
            <a href="#work" className="btn">See my work</a>
          </div>
          <p className="hero3__facts">31 websites and products shipped. 40K+ people follow my work on Instagram. Projects start from ₹1 lakh.</p>
        </div>
        <figure className="hero3__photo">
          <img src="/mohit-pareek.jpg" alt="Mohit Pareek" width={800} height={1000} fetchPriority="high" decoding="async" />
          <figcaption>Mohit Pareek, Jaipur</figcaption>
        </figure>
      </div>
    </section>
  )
}

const INTRO = 'Most businesses don’t need more software. They need the right fix for the one thing that keeps going wrong. I find it, show you two or three ways to solve it, and build the one you choose.'

export function Lift({ children }: { children: React.ReactNode }) {
  const names = getAllWebsites().map(p => p.title)
  return (
    <div className="lift">
      <section className="sec intro-sec" aria-label="Why work with me">
        <div className="cw">
          <p className="intro">{INTRO}</p>
          <p className="built"><span>Some of the businesses I’ve built for:</span> {names.join(', ')}.</p>
        </div>
      </section>
      {children}
    </div>
  )
}
