import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { INDUSTRIES, SERVICES } from '../../data/home'
import { pickChip } from '../../lib/pick'
import { workShot } from '../../data/shots'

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
  {
    t: 'Tell us what keeps going wrong',
    d: 'Book a 30-minute problem call or send a WhatsApp. No technical words needed, just how the work moves today.',
    vis: (
      <div className="vis" aria-hidden>
        <span className="cap">Example chat</span>
        <span className="bub">Leads come in at night and we reply the next day.</span>
        <span className="bub bub--me">Where do they come from, and who replies?</span>
        <span className="bub">WhatsApp and 99acres. Mostly me.</span>
      </div>
    ),
  },
  {
    t: 'We find the real problems',
    d: 'We map where time, money or customers are lost, and separate the causes from the symptoms.',
    vis: (
      <div className="vis" aria-hidden>
        <span className="cap">Example findings</span>
        <div className="chips">
          {['Slow first reply', 'No follow-up', 'Leads in three places', 'Founder answers everything', 'No clear numbers'].map((c, i) => <span key={c} className={`chip${i < 3 ? ' is-on' : ''}`} style={{ cursor: 'default' }}>{c}</span>)}
        </div>
      </div>
    ),
  },
  {
    t: 'You choose from 2–3 options',
    d: 'Each option comes with a price and a date. Your team finalises the plan. Nothing starts without your yes.',
    vis: (
      <div className="vis" aria-hidden>
        <span className="cap">Example proposal</span>
        <div className="opt"><b>A. Change the process</b><span>No build</span></div>
        <div className="opt is-pick"><b>B. Connect your tools</b><span>Chosen</span></div>
        <div className="opt"><b>C. A custom tool</b><span>Bigger build</span></div>
      </div>
    ),
  },
  {
    t: 'We build it and deliver',
    d: 'Design, build, testing and launch, then handover and training for your team. You own everything.',
    acc: true,
    vis: <div className="done" aria-hidden>Problem fixed.</div>,
  },
]

export function Steps() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current
    if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = Array.from(box.querySelectorAll<HTMLElement>('.step'))
    const on = () => {
      if (window.innerWidth <= 1000) { cards.forEach(c => { c.style.transform = ''; c.style.filter = '' }); return }
      cards.forEach((c, i) => {
        const top = c.getBoundingClientRect().top
        const over = cards.slice(i + 1).filter(n => n.getBoundingClientRect().top - top < 60).length
        c.style.transform = over ? `scale(${1 - 0.05 * over})` : ''
        c.style.filter = over ? `brightness(${1 - 0.12 * over})` : ''
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <section className="sec" id="how" aria-labelledby="how-h">
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="how-h" className="h2">How it works. No surprises.</h2>
          <p className="sub">Four steps from “something keeps going wrong” to “that’s fixed”. You see the price before anything is built.</p>
        </div>
        <div className="stack" id="stack" ref={ref}>
          {STEPS.map((s, i) => (
            <article key={s.t} className={`step${s.acc ? ' step--acc' : ''}`}>
              <div>
                <span className="step__n">Step {i + 1} of 4</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
              {s.vis}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
