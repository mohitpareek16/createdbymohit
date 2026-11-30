import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { INDUSTRIES, SERVICES, PIPE } from '../../data/home'
import { pickChip } from '../../lib/pick'

const SHORT: Record<string, string> = { cafe: 'cafe', realestate: 'property business', retail: 'shop', agency: 'agency' }

export function Bento() {
  const [idx, setIdx] = useState(0)
  const [shown, setShown] = useState(0)
  const [morph, setMorph] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const d = INDUSTRIES[shown]

  const go = (i: number) => {
    if (i === idx) return
    setIdx(i)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(i); return }
    setMorph(true)
    window.setTimeout(() => { setShown(i); setMorph(false) }, 350)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = (idx + (e.key === 'ArrowRight' ? 1 : -1) + INDUSTRIES.length) % INDUSTRIES.length
    go(n); tabs.current[n]?.focus()
  }

  return (
    <section className="sec" id="fix" aria-labelledby="fix-h" style={{ borderTop: '1px solid var(--line)' }}>
      <div className="cw">
        <div className="rv" style={{ display: 'grid', gap: 20 }}>
          <h2 id="fix-h" className="h2">Pick your business. <span className="serif">See your fix.</span></h2>
          <p className="sub">Every business loses time in its own way. Here is what that usually looks like, and what I build for it.</p>
        </div>
        <div className="seg2 rv" role="tablist" aria-label="Business type" onKeyDown={onKey} style={{ marginTop: 32 }}>
          {INDUSTRIES.map((x, i) => (
            <button key={x.key} ref={el => { tabs.current[i] = el }} role="tab" id={`tab-${x.key}`} aria-selected={i === idx} aria-controls="bento" tabIndex={i === idx ? 0 : -1} onClick={() => go(i)}>{x.label}</button>
          ))}
        </div>
        <div id="bento" role="tabpanel" aria-labelledby={`tab-${INDUSTRIES[idx].key}`} className={`bento${morph ? ' is-morphing' : ''}`}>
          <div className="card bento__lead">
            <h3 className="morph">{d.title}</h3>
            <div className="bento__pf">
              <div className="morph" style={{ transitionDelay: '50ms' }}><b>The problem</b><p>{d.problem}</p></div>
              <div className="morph" style={{ transitionDelay: '100ms' }}><b>The fix</b><p style={{ color: 'var(--ink)' }}>{d.fix}</p></div>
            </div>
          </div>
          <div className="card">
            <p className="cap">What you get</p>
            <ul>{d.builds.map((b, i) => <li key={b} className="tick morph" style={{ transitionDelay: `${i * 60}ms` }}>{b}</li>)}</ul>
          </div>
          <div className="card" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
            <p className="cap">Example screen</p>
            {d.mock.map((m, i) => (
              <div key={m.a} className="mockrow morph" style={{ transitionDelay: `${i * 70}ms` }}><span><b>{m.a}</b><small>{m.b}</small></span><em>{m.tag}</em></div>
            ))}
          </div>
          <div className="card">
            <p className="cap">Works with what you use</p>
            <div className="tools">{d.tools.map(t => <span key={t} className="morph">{t}</span>)}</div>
          </div>
          <button type="button" className="card bento__cta" onClick={() => pickChip('business', d.label)}>
            <h3>Fix this for my {SHORT[d.key] ?? 'business'} <span aria-hidden>→</span></h3>
            <span>Tell me your problem. It takes two minutes.</span>
          </button>
        </div>
      </div>
    </section>
  )
}

function Pipeline() {
  const [pos, setPos] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPos(PIPE.length - 1); return }
    let t: number
    const step = (p: number) => {
      setPos(p)
      t = window.setTimeout(() => step(p === PIPE.length - 1 ? 0 : p + 1), p === PIPE.length - 1 ? 2500 : 1100)
    }
    step(0)
    return () => window.clearTimeout(t)
  }, [])
  return (
    <div className="card pipe rv">
      <h3>Example: an enquiry that moves on its own</h3>
      <p className="sub" style={{ marginTop: 8 }}>A new lead gets a reply, books a visit and is followed up, without anyone remembering to do it.</p>
      <div className="pipe__cols" aria-hidden>
        {PIPE.map((c, i) => (
          <div key={c} className="pipe__col">
            <span>{c}</span>
            {pos === i && <div className="lead-pill" key={`${i}-${pos}`}><i>R</i><span>Riya, 2 BHK</span></div>}
          </div>
        ))}
      </div>
    </div>
  )
}

export function Services() {
  return (
    <section className="sec" id="services" aria-labelledby="svc-h" style={{ background: 'var(--bg)', borderTop: '1px solid var(--line)' }}>
      <div className="cw">
        <div className="rv" style={{ display: 'grid', gap: 20 }}>
          <h2 id="svc-h" className="h2">Three things I build, <span className="serif">done properly.</span></h2>
          <p className="sub">Always the smallest thing that fixes the problem. Sometimes that is a website, sometimes a tool, sometimes a few automations.</p>
        </div>
        <div className="svc">
          {SERVICES.map((s, i) => (
            <div key={s.n} className="card rv" style={{ transitionDelay: `${i * 100}ms` }}>
              <span className="num">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
          <Pipeline />
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  {
    t: 'Tell me what keeps going wrong',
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
    t: 'I find the real problems',
    d: 'I map where time, money or customers are lost, and separate the causes from the symptoms.',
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
    t: 'I build it and deliver',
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
        <div className="rv" style={{ display: 'grid', gap: 20 }}>
          <h2 id="how-h" className="h2">How it works. <span className="serif">No surprises.</span></h2>
          <p className="sub">Four steps from “something keeps going wrong” to “that’s fixed”. You see the price before anything is built.</p>
        </div>
        <div className="stack" id="stack" ref={ref}>
          {STEPS.map((s, i) => (
            <article key={s.t} className={`step${s.acc ? ' step--acc' : ''}`}>
              <div>
                <span className="step__n">0{i + 1}</span>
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
