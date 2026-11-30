import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllWebsites } from '../../data/websites'
import { FACTS, IMPACT, PIPE } from '../../data/home'

const HEAD = ['Find the problem.', 'Build the fix.']

function Flow() {
  const [pos, setPos] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPos(PIPE.length - 1); return }
    let t: number
    const step = (p: number) => {
      setPos(p)
      t = window.setTimeout(() => step(p === PIPE.length - 1 ? 0 : p + 1), p === PIPE.length - 1 ? 2600 : 1300)
    }
    step(0)
    return () => window.clearTimeout(t)
  }, [])
  return (
    <div className="flow" aria-label="Example: an enquiry moving through the business on its own">
      <p className="cap">Example: one enquiry, handled without anyone remembering to</p>
      <ol>
        {PIPE.map((label, i) => (
          <li key={label} className={i === pos ? 'is-now' : i < pos ? 'is-done' : ''}>
            <span className="flow__dot" aria-hidden />
            <span className="flow__label">{label}</span>
            {i === pos && <span className="lead-pill" key={pos}><i>R</i>Riya, 2 BHK enquiry</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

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
          <p className="hero3__lead">We’re a small team of designers and builders in Jaipur. We find what slows your business down and build the fix: websites, tools and automations.</p>
          <div className="hero3__actions">
            <Link to="/booking" className="btn btn--primary">Book a 30-minute call</Link>
            <a href="#contact" className="btn">Tell us your problem</a>
          </div>
          <p className="hero3__facts">The first call is free. Projects start from ₹1 lakh, and you see the price before anything is built.</p>
        </div>
        <Flow />
      </div>
    </section>
  )
}

export function Clients() {
  const sites = getAllWebsites()
  const loop = [...sites, ...sites]
  return (
    <section className="clients" id="clients" aria-labelledby="clients-h">
      <div className="cw">
        <h2 id="clients-h" className="clients__h">{sites.length} brands we’ve built for, across travel, education, finance, food, real estate, agriculture, media and social impact</h2>
      </div>
      <div className="logos">
        <ul className="logos__track">
          {loop.map((s, idx) => (
            <li key={`${s.slug}-${idx}`} aria-hidden={idx >= sites.length ? true : undefined}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" tabIndex={idx >= sites.length ? -1 : 0}>
                <i style={{ background: s.accentColor }} aria-hidden />{s.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Impact() {
  return (
    <section className="sec impact" id="impact" aria-labelledby="impact-h">
      <div className="cw impact__grid">
        <div>
          <h2 id="impact-h" className="h2">What we’ve done, and what changes when it’s fixed.</h2>
          <p className="sub" style={{ marginTop: 20 }}>Most businesses don’t need more software. They need the right fix for the one thing that keeps going wrong. We find it, show you two or three ways to solve it, and build the one you choose.</p>
          <dl className="facts2">
            {FACTS.map(f => <div key={f.l}><dt>{f.v}</dt><dd>{f.l}</dd></div>)}
          </dl>
        </div>
        <ol className="points">
          {IMPACT.map(p => (
            <li key={p.t}>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
