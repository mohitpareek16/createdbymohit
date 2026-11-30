import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllWebsites } from '../../data/websites'
import { FACTS, IMPACT, PIPE } from '../../data/home'
import Scramble from '../fx/Scramble'
import { motion, useScroll, useTransform } from 'framer-motion'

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
      <p className={`msg${pos > 0 ? ' is-tidy' : ''}`} aria-hidden>hi do u do 2bhk?? need to see sat <span>11:42 pm</span></p>
      <ol style={{ ['--p' as string]: pos }}>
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
  const sec = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, -140])
  const textO = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const flowS = useTransform(scrollYProgress, [0, 0.5], [0.94, 1.04])
  const fxY = useTransform(scrollYProgress, [0, 1], [0, 220])
  return (
    <section ref={sec} className="hero3" id="top" aria-labelledby="hero-h">
      <motion.div className="hero3__fx" aria-hidden style={{ y: fxY }}><i className="beams" /><i className="horizon" /></motion.div>
      <div className="cw hero3__grid">
        <motion.div className="hero3__text" style={{ y: textY, opacity: textO }}>
          <h1 id="hero-h" aria-label={HEAD.join(' ')}>
            {HEAD.map((line, l) => (
              <span key={l} aria-hidden className="hero3__line">
                {line.split(' ').map((word, w, arr) => (
                  <span key={w} className={`hero3__word${word.startsWith('problem') ? ' is-strike' : word.startsWith('fix') ? ' is-mark' : ''}`}>
                    {[...word].map((c, k) => <span key={k} className="ch" style={{ animationDelay: `${0.1 + (i++) * 0.024}s` }}>{c}</span>)}
                    {w < arr.length - 1 ? ' ' : null}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero3__lead">We’re a professional team of designers and builders who know today’s tools, and what to build and what not to. We find what slows your business down and build the fix: websites, tools and AI automations.</p>
          <div className="hero3__actions">
            <Link to="/booking" className="btn btn--primary">Book a 30-minute call</Link>
            <a href="#contact" className="btn">Tell us your problem</a>
          </div>
          <p className="hero3__facts">The first call is free. Projects start from ₹1 lakh, and you see the price before anything is built.</p>
        </motion.div>
        <motion.div className="hero3__flowwrap" style={{ scale: flowS }}><Flow /></motion.div>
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
        <h2 id="clients-h" className="clients__h">{sites.length} brands we’ve built for</h2>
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

function CountUp({ value }: { value: string }) {
  const m = value.match(/^(\d+)(.*)$/)
  const target = m ? parseInt(m[1], 10) : 0
  const [n, setN] = useState(m ? 0 : target)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!m) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(target); return }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min((t - t0) / 1400, 1)
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))))
        if (k < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [target, m])
  return <dt ref={ref as React.RefObject<HTMLElement>} aria-label={value}>{m ? `${n}${m[2]}` : value}</dt>
}

export function Impact() {
  return (
    <section className="sec impact" id="impact" aria-labelledby="impact-h" onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--bx', `${((e.clientX - r.left) / r.width) * 100}%`) }}>
      <div className="beam" aria-hidden />
      <div className="cw impact__grid">
        <div>
          <h2 id="impact-h" className="h2"><Scramble text="What we’ve done, and what changes when it’s fixed." /></h2>
          <p className="sub" style={{ marginTop: 20 }}>Most businesses don’t need more software. They need the right fix for the one thing that keeps going wrong. We find it, show you two or three ways to solve it, and build the one you choose.</p>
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
      <div className="cw">
        <dl className="stems">
          {FACTS.map((f, i) => <div key={f.l} className="stem" style={{ ['--h' as string]: `${46 + i * 18}%` }}><CountUp value={f.v} /><dd>{f.l}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}
