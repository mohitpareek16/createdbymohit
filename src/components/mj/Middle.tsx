import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { INDUSTRIES, SERVICES } from '../../data/home'
import { pickChip } from '../../lib/pick'
import { workShot } from '../../data/shots'
import { motion, useScroll, useTransform } from 'framer-motion'
import Scramble from '../fx/Scramble'

const SHORT: Record<string, string> = { cafe: 'cafe', realestate: 'property business', retail: 'shop', agency: 'agency' }

export function Bento() {
  const [idx, setIdx] = useState(0)
  const n = INDUSTRIES.length
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const next = (idx + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + n) % n
    setIdx(next); refs.current[next]?.focus()
  }

  return (
    <section className="sec" id="fix" aria-labelledby="fix-h" style={{ borderTop: '1px solid var(--line)' }}>
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="fix-h" className="h2">If your business is like this, here is how we help.</h2>
          <p className="sub">Four examples, not a list of who we work with. Every business loses time in its own way, and we start from yours. Pick a layer to bring it forward.</p>
        </div>
        <div className="deck" role="tablist" aria-label="Example businesses" onKeyDown={onKey} style={{ ['--n' as string]: n }}>
          {INDUSTRIES.map((d, i) => {
            const depth = (i - idx + n) % n
            const front = depth === 0
            return (
              <div
                key={d.key}
                ref={el => { refs.current[i] = el }}
                role="tab"
                id={`tab-${d.key}`}
                aria-selected={front}
                aria-controls={`panel-${d.key}`}
                tabIndex={front ? 0 : -1}
                className={`layer${front ? ' is-front' : ''}`}
                style={{ ['--d' as string]: depth, zIndex: n - depth }}
                onClick={() => !front && setIdx(i)}
              >
                <div className="layer__bar">
                  <span className="layer__no">0{i + 1}</span>
                  <span className="layer__label">{d.label}</span>
                  <span className="layer__hint" aria-hidden>{front ? 'Viewing' : 'Open'}</span>
                </div>
                <div className="layer__body" id={`panel-${d.key}`} role="tabpanel" aria-labelledby={`tab-${d.key}`} aria-hidden={!front}>
                  <div className="layer__main">
                    <h3>{d.title}</h3>
                    <div className="layer__pf">
                      <div><b>The problem</b><p>{d.problem}</p></div>
                      <div><b>The fix</b><p style={{ color: 'var(--ink)' }}>{d.fix}</p></div>
                    </div>
                    <button type="button" className="btn btn--primary" tabIndex={front ? 0 : -1} onClick={e => { e.stopPropagation(); pickChip('business', d.label) }}>
                      Fix this for my {SHORT[d.key] ?? 'business'}
                    </button>
                  </div>
                  <div className="layer__side">
                    <div>
                      <p className="cap">What you get</p>
                      <ul>{d.builds.map(x => <li key={x} className="tick">{x}</li>)}</ul>
                    </div>
                    <div>
                      <p className="cap">Example screen</p>
                      {d.mock.map(m => (
                        <div key={m.a} className="mockrow"><span><b>{m.a}</b><small>{m.b}</small></span><em>{m.tag}</em></div>
                      ))}
                    </div>
                    <p className="layer__tools"><span className="cap">Works with</span> {d.tools.join(', ')}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const SVC_WORD = ['Websites', 'Tools', 'Automation']
const SVC_SHOT = ['banarsilassi', 'ops-kontentmedia', '']

export function Services() {
  const [hover, setHover] = useState(-1)
  const sec = useRef<HTMLElement>(null)
  const prev = useRef<HTMLDivElement>(null)
  const onMove = (e: React.PointerEvent) => {
    const r = sec.current?.getBoundingClientRect(); const el = prev.current
    if (!r || !el) return
    el.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) translate(-50%, -50%)`
  }
  return (
    <section ref={sec} className="sec svc2-sec" id="services" aria-labelledby="svc-h" onPointerMove={onMove} onPointerLeave={() => setHover(-1)}>
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="svc-h" className="h2">Three things we build, done properly.</h2>
          <p className="sub">Always the smallest thing that fixes the problem.</p>
        </div>
        <ul className="svc2">
          {SERVICES.map((s, i) => (
            <li key={s.n} className={hover === i ? 'is-on' : ''} onPointerEnter={() => setHover(i)}>
              <span className="svc2__n">{s.n}</span>
              <h3 className="svc2__w" aria-label={`${SVC_WORD[i]}: ${s.t}`}><span aria-hidden data-word={SVC_WORD[i]}>{SVC_WORD[i]}</span></h3>
              <div className="svc2__d"><b>{s.t}</b><p>{s.d}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div ref={prev} className={`svc2-prev${hover >= 0 ? ' is-on' : ''}`} aria-hidden>
        {[0, 1, 2].map(i => (
          <div key={i} className={`svc2-prev__f${hover === i ? ' is-on' : ''}`}>
            {SVC_SHOT[i] && workShot(SVC_SHOT[i])
              ? <img src={workShot(SVC_SHOT[i])} alt="" loading="lazy" />
              : <div className="svc2-flow"><span>New enquiry</span><span>First reply sent</span><span>Follow-up in 2 days</span><span>Visit booked</span></div>}
          </div>
        ))}
      </div>
    </section>
  )
}

const STEPS = [
  { t: 'We sit with you and understand the business', d: 'A 30-minute call, or a visit. You tell us how the work runs and what keeps going wrong. No technical words needed.', acc: false },
  { t: 'We map how work flows today', d: 'We follow one enquiry, order or task from start to end and mark where time, money or customers are lost.', acc: false },
  { t: 'We propose ideas and features', d: 'You get two or three options, each with a price and a date. Nothing starts without your yes.', acc: false },
  { t: 'We research and design', d: 'We study what already works, then design the screens and steps with you, in your own look and voice.', acc: false },
  { t: 'We build in phases', d: 'Working pieces ship phase by phase. We use AI where it speeds things up, and hand-check security, servers and production concerns.', acc: false },
  { t: 'We test everything', d: 'Automated code tests, plus checks on real phones and browsers, before anything reaches your customers.', acc: false },
  { t: 'You review, we fix and deliver', d: 'Your changes first, then launch, handover and training for your team. You own everything.', acc: true },
]

export function Steps() {
  const four = [
    { t: 'Tell us what keeps going wrong', d: 'A 30-minute call. No jargon.' },
    { t: 'We find the real problems', d: 'We look past the symptom to the cause.' },
    { t: 'You choose from 2 or 3 options', d: 'With the price, before anything is built.' },
    { t: 'We build and deliver', d: 'Tested, handed over, and yours.' },
  ]
  return (
    <section className="cw strip4" id="how" aria-labelledby="how-h">
      <h2 id="how-h" className="h2">How it works.</h2>
      <ol className="strip4__list">
        {four.map((s, i) => <li key={s.t}><span aria-hidden>0{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
      </ol>
    </section>
  )
}
