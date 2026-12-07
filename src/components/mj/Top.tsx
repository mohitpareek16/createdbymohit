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
    <div className="flow" aria-label="Example: a late-night enquiry, before and after the fix">
      <span className="flow__ex">Example</span>
      <div className="flow__side flow__side--problem">
        <span className="flow__tag">The problem</span>
        <p className="msg" aria-hidden>hi do u do 2bhk?? need to see sat <span>11:42 pm</span></p>
        <p className="flow__note">Seen the next morning. By then they have called someone else.</p>
      </div>
      <div className="flow__arrow" aria-hidden><i /></div>
      <div className="flow__side flow__side--fix">
        <span className="flow__tag flow__tag--fix">The fix</span>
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
      <motion.div className="hero3__fx" aria-hidden style={{ y: fxY }}><i className="orb-a" /><i className="orb-b" /><i className="dots" /></motion.div>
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
          <p className="hero3__lead">We find what slows your business down and build the fix: websites, tools and automations.</p>
          <div className="hero3__actions">
            <Link to="/booking" className="btn btn--primary">Book a 30-minute call</Link>
            <a href="#contact" className="btn">Tell us your problem</a>
          </div>
          <p className="hero3__facts">First call free. Projects from ₹1 lakh.</p>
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
  const suffix = m ? m[2] : ''
  const [n, setN] = useState(0)
  const [done, setDone] = useState(!m)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!m) return
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(target); setDone(true); return }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min((t - t0) / 1200, 1)
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))))
        if (k < 1) raf = requestAnimationFrame(tick)
        else setDone(true)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return <dt ref={ref as React.RefObject<HTMLElement>} aria-label={value}>{done ? value : `${n}${suffix}`}</dt>
}

const BEFORE = [
  'Enquiries sit in calls, WhatsApp and portals. Replies wait until the next morning.',
  'The steps live in the owner’s head. When they are away, the work stops.',
  'Sales and follow-ups get copied between sheets by hand.',
  'Re-typing, chasing and reporting eat the day.',
  'Software gets built and you are left guessing what you will get.',
]

export function Impact() {
  const [after, setAfter] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setAfter(true); return }
    let t = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      t = window.setTimeout(() => { if (!touched.current) setAfter(true) }, 1400)
    }, { threshold: 0.35 })
    io.observe(el)
    return () => { io.disconnect(); window.clearTimeout(t) }
  }, [])
  const flip = (v: boolean) => { touched.current = true; setAfter(v) }
  return (
    <section className="sec impact" id="impact" aria-labelledby="impact-h">
      <div className="cw impact2">
        <div className="impact2__head">
          <h2 id="impact-h" className="h2"><Scramble text="What changes when it’s fixed." /></h2>
          <p className="sub">Most businesses don’t need more software. They need the right fix for the one thing that keeps going wrong.</p>
          <div className="ba" role="group" aria-label="Show before or after the fix">
            <span className="ba__thumb" style={{ transform: after ? 'translateX(100%)' : 'none' }} aria-hidden />
            <button type="button" aria-pressed={!after} onClick={() => flip(false)}>Before</button>
            <button type="button" aria-pressed={after} onClick={() => flip(true)}>After</button>
          </div>
        </div>
        <div ref={box} className={`ba-list${after ? ' is-after' : ''}`} role="list">
          {IMPACT.map((p, i) => (
            <div key={p.t} role="listitem" className="ba-row" style={{ ['--i' as string]: i }}>
              <span className="ba-mark" aria-hidden><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path className="x" d="M5 5l10 10M15 5L5 15" /><path className="v" d="M4.5 10.5l3.5 3.5 7.5-8" /></svg></span>
              <div className="ba-txt">
                <h3>{p.t}</h3>
                <div className="ba-swap">
                  <p className="ba-b" aria-hidden={after}>{BEFORE[i]}</p>
                  <p className="ba-a" aria-hidden={!after}>{p.d}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="cw">
        <dl className="proofs">
          {FACTS.map(f => <div key={f.l} className="proofs__c"><CountUp value={f.v} /><dd>{f.l}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}
