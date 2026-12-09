import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllWebsites } from '../../data/websites'
import { FACTS, IMPACT } from '../../data/home'
import Scramble from '../fx/Scramble'
import { motion, useScroll, useTransform } from 'framer-motion'

const HEAD = ['Find the problem.', 'Build the fix.']

const PROCESS = [
  { t: 'Understand your business', d: 'We sit with you and learn how the business really runs.' },
  { t: 'See how work flows today', d: 'We walk through your current flow and mark where it slows down.' },
  { t: 'Propose ideas and features', d: 'You get two or three options, each with a price and a date.' },
  { t: 'Research and design', d: 'We study what works elsewhere, then design the screens and steps.' },
  { t: 'Build in phases', d: 'Working pieces ship one phase at a time, built to production standard.' },
  { t: 'Test everything', d: 'Automated code tests and real-device checks before anything goes live.' },
  { t: 'Review, fix and deliver', d: 'Your changes, then launch, handover and training. You own it all.' },
]

function Flow() {
  const [pos, setPos] = useState(0)
  const [hold, setHold] = useState(false)
  const reduce = useRef(false)
  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce.current) setPos(PROCESS.length - 1)
  }, [])
  useEffect(() => {
    if (hold || reduce.current) return
    const t = window.setTimeout(() => setPos(p => (p === PROCESS.length - 1 ? 0 : p + 1)), pos === PROCESS.length - 1 ? 2600 : 1900)
    return () => window.clearTimeout(t)
  }, [pos, hold])
  return (
    <div className="pf" aria-label="How we solve a problem, in seven steps">
      <span className="pf__cap">How we solve it</span>
      <ol className="pf__list" style={{ ['--p' as string]: pos }}>
        {PROCESS.map((s, i) => (
          <li key={s.t} className={i === pos ? 'is-now' : i < pos ? 'is-done' : ''}>
            <button type="button" onClick={() => { setPos(i); setHold(true) }} aria-current={i === pos ? 'step' : undefined}>
              <span className="pf__n" aria-hidden>{i < pos ? '✓' : i + 1}</span>
              <span className="pf__t">{s.t}</span>
            </button>
            <p className="pf__d">{s.d}</p>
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
        <h2 id="clients-h" className="clients__h">50+ projects we’ve built</h2>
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
