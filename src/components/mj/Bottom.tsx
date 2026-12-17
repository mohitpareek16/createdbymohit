import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { getAllWebsites, FEATURED, isLive } from '../../data/websites'
import { workShot } from '../../data/shots'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { lenis } from '../../lib/lenis'
import { sendLead } from '../../lib/leads'
import { sourceLine } from '../../lib/attribution'
import { FAQ, INCLUDES, PROBLEM_CHIPS, BUSINESS_CHIPS, BUDGET_CHIPS } from '../../data/home'
import { EMAIL, CALENDAR_URL, CALENDAR_EMBED, whatsappLink } from '../../data/studio'
import type { PickGroup } from '../../lib/pick'

const openWA = (text: string) => window.open(whatsappLink(text), '_blank', 'noopener')

/* Work: every project on a 3D drum that turns as you scroll */
export function Work() {
  const list = getAllWebsites()
  const n = list.length
  const nFeat = FEATURED.filter(slug => list.some(p => p.slug === slug)).length
  const sec = useRef<HTMLElement>(null)
  const [on, setOn] = useState(0)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end end'] })
  const rot = useTransform(scrollYProgress, v => -v * 360 * (n - 1) / n)
  useMotionValueEvent(scrollYProgress, 'change', v => setOn(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))))
  const go = (i: number) => {
    const el = sec.current; if (!el) return
    const top = el.getBoundingClientRect().top + scrollY
    lenis.scrollTo(top + (i / (n - 1)) * (el.offsetHeight - innerHeight) + 2, { duration: 1.2 })
  }
  const skip = () => { const nx = document.getElementById('pricing'); if (nx) lenis.scrollTo(nx, { offset: -72, duration: 1.2 }) }
  const p = list[on]
  const R = Math.round((n * 470) / (2 * Math.PI))
  const status = isLive(p) ? 'Completed · Live' : 'Completed'
  return (
    <section ref={sec} className="drum-sec" id="work" aria-labelledby="work-h" style={{ ['--n' as string]: n }}>
      <div className="drum-sticky">
        <div className="drum" aria-hidden data-cursor="Scroll">
          <motion.div className="drum__ring" style={{ rotateY: rot, ['--R' as string]: `${R}px` }}>
            {list.map((s, i) => (
              <div key={s.slug} className={`drum__card${i === on ? ' is-on' : ''}`} style={{ transform: `rotateY(${(i * 360) / n}deg) translateZ(${R}px)` }}>
                {workShot(s.slug) ? <img src={workShot(s.slug)} alt="" loading="lazy" decoding="async" /> : <span className="ribbon__ph" style={{ background: s.gradient }}><b>{s.title}</b></span>}
              </div>
            ))}
          </motion.div>
        </div>
        <div className="cw drum-ui">
          <div className="drum-left">
            <h2 id="work-h" className="h2">Real work, delivered.</h2>
            <p className="drum-count">{String(on + 1).padStart(2, '0')} / {n} <span>of 50+ projects</span></p>
            <div className="drum-now" key={p.slug}>
              <h3>{p.title}</h3>
              <p className="drum-meta">{p.category} · {status}</p>
              <p className="drum-desc">{p.description}</p>
              <div className="drum-btns">
                {isLive(p)
                  ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary">Visit the site</a>
                  : <Link to={`/work/site/${p.slug}`} className="btn btn--primary">About this project</Link>}
                {isLive(p) && <Link to={`/work/site/${p.slug}`} className="btn">Details</Link>}
              </div>
            </div>
            <button type="button" className="skipbtn" onClick={skip}>Skip to pricing <span aria-hidden>↓</span></button>
          </div>
          <nav className="drum-index" aria-label="All projects">
            <p className="drum-index__h">Featured</p>
            <ul>
              {list.slice(0, nFeat).map((s, i) => <li key={s.slug}><button type="button" className={i === on ? 'is-on' : ''} aria-current={i === on} onClick={() => go(i)}>{s.title}</button></li>)}
            </ul>
            <p className="drum-index__h">More projects</p>
            <ul>
              {list.slice(nFeat).map((s, k) => { const i = nFeat + k; return <li key={s.slug}><button type="button" className={i === on ? 'is-on' : ''} aria-current={i === on} onClick={() => go(i)}>{s.title}</button></li> })}
            </ul>
          </nav>
        </div>
      </div>
      <ul className="drum-mobile" aria-label="Projects">
        {list.map(s => (
          <li key={s.slug}>
            <Link to={`/work/site/${s.slug}`}>
              {workShot(s.slug) ? <img src={workShot(s.slug)} alt="" loading="lazy" decoding="async" /> : <span className="ribbon__ph" style={{ background: s.gradient }}><b>{s.title}</b></span>}
              <b>{s.title}</b><span>{s.category} · {isLive(s) ? 'Completed · Live' : 'Completed'}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="cw drum-mobile-more">Plus 50+ projects in total. <Link to="/booking">Ask us about one like yours.</Link></p>
    </section>
  )
}

/* Pricing + modal */
const SPEEDS = ['Standard', 'Faster', 'Urgent']

function Modal({ summary, onClose }: { summary: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLElement>('input')?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); prev?.focus() }
  }, [onClose])
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const phone = String(f.get('phone') || '').replace(/\D/g, '')
    if (!/^(91)?[6-9]\d{9}$/.test(phone)) { setErr('Enter a 10-digit Indian mobile number.'); return }
    setErr('')
    sendLead('quote', { name: String(f.get('name') || ''), contact: phone + (f.get('email') ? ' / ' + f.get('email') : ''), note: summary, hp: String(f.get('hp_check') || '') })
    openWA([`Hi, I'd like to start a project.`, summary, `Name: ${f.get('name')}`, `Phone: ${phone}`, f.get('email') ? `Email: ${f.get('email')}` : '', sourceLine()].filter(Boolean).join('\n'))
    setDone(true)
  }
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-h">
      <div className="modal__bg" onClick={onClose} />
      <div className="modal__box" ref={box}>
        {done ? (
          <>
            <h3 id="modal-h">Your message is ready in WhatsApp.</h3>
            <p className="sub">Send it and we’ll reply within one business day with the next step.</p>
            <button type="button" className="btn" onClick={onClose}>Close</button>
          </>
        ) : (
          <form onSubmit={submit} style={{ display: 'grid', gap: 16 }} noValidate>
            <h3 id="modal-h">Start the project</h3>
            <p className="cap">{summary}</p>
            <label className="field2"><span>Name</span><input name="name" type="text" required autoComplete="name" /></label>
            <label className={`field2${err ? ' has-err' : ''}`}><span>WhatsApp number</span><input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="98765 43210" aria-invalid={!!err} aria-describedby="phone-err" />{err && <span className="err" id="phone-err">{err}</span>}</label>
            <label className="field2"><span>Email (optional)</span><input name="email" type="email" autoComplete="email" /></label>
            <input name="hp_check" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden className="hp" />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="submit" className="btn btn--primary">Send on WhatsApp</button>
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

const BANDS = [
  { max: 3, label: 'One focused fix', buys: 'A website that brings enquiries, a few automations, or one tool for your team.', time: '2 to 3 weeks' },
  { max: 10, label: 'A bigger build', buys: 'A larger website or tool, or several fixes connected so they work as one.', time: '4 to 10 weeks' },
  { max: 25, label: 'A multi-part project', buys: 'Several connected pieces built in stages, so each one is live before the next starts.', time: 'Set in your proposal' },
]
const FASTER: Record<string, string> = { Standard: 'Normal pace', Faster: 'Prioritised: we start sooner', Urgent: 'Rush: we confirm what is possible on the call' }

export function Pricing() {
  const [tab, setTab] = useState<'custom' | 'unsure'>('custom')
  const [lakh, setLakh] = useState(3)
  const [speed, setSpeed] = useState(SPEEDS[0])
  const [req, setReq] = useState('')
  const [modal, setModal] = useState(false)
  const amount = lakh >= 25 ? '₹25 lakh+' : `₹${lakh} lakh`
  const band = BANDS.find(x => lakh <= x.max) ?? BANDS[2]
  const summary = `Budget: ${amount}. Speed: ${speed}.${req ? ` Needs: ${req}` : ''}`
  return (
    <section className="sec" id="pricing" aria-labelledby="price-h">
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="price-h" className="h2">Clear prices, before we build.</h2>
          <p className="sub">Most projects start from ₹1 lakh. If your need is smaller, tell us and we’ll say honestly whether we can help, or point you to a simpler option. Move the slider to see what a budget usually covers.</p>
        </div>
        <div className="seg2" role="tablist" aria-label="Pricing" style={{ marginTop: 28 }}>
          <button role="tab" aria-selected={tab === 'custom'} onClick={() => setTab('custom')}>Custom project</button>
          <button role="tab" aria-selected={tab === 'unsure'} onClick={() => setTab('unsure')}>Not sure yet</button>
        </div>
        {tab === 'custom' ? (
          <div className="quote">
            <div className="quote__in">
              <div>
                <label className="cap" htmlFor="budget">Your budget</label>
                <input id="budget" className="range" type="range" min={1} max={25} step={1} value={lakh} onChange={e => setLakh(Number(e.target.value))} aria-valuetext={amount} />
                <div className="quote__scale" aria-hidden><span>₹1 lakh</span><span>₹25 lakh+</span></div>
              </div>
              <div className="field2"><span>How fast do you need it?</span>
                <div className="seg2" role="group" aria-label="Speed">{SPEEDS.map(x => <button key={x} type="button" aria-pressed={speed === x} onClick={() => setSpeed(x)}>{x}</button>)}</div>
              </div>
              <label className="field2"><span>What should it do? (optional)</span><textarea rows={3} value={req} onChange={e => setReq(e.target.value)} placeholder="Bookings on WhatsApp, a dashboard for daily sales…" /></label>
            </div>
            <aside className="qcard" aria-live="polite" aria-label="Your quote request">
              <div className="qcard__head"><span>Quote request</span><span>Draft</span></div>
              <p className="qcard__amt" key={amount}>{amount}</p>
              <p className="qcard__kind">{band.label}</p>
              <dl className="qcard__rows">
                <div><dt>Usually covers</dt><dd>{band.buys}</dd></div>
                <div><dt>Typical time</dt><dd>{band.time}</dd></div>
                <div><dt>Pace</dt><dd>{speed}. {FASTER[speed]}.</dd></div>
                {req && <div><dt>Your note</dt><dd>{req}</dd></div>}
              </dl>
              <ul className="qcard__inc">{INCLUDES.map(x => <li key={x} className="tick">{x}</li>)}</ul>
              <p className="qcard__fine">A guide, not a final price. You get 2 to 3 options, each with a price and a date, before anything is built.</p>
              <button type="button" className="btn btn--primary" onClick={() => setModal(true)}>Send this quote request</button>
            </aside>
          </div>
        ) : (
          <div className="quote quote--solo">
            <div style={{ display: 'grid', gap: 20 }}>
              <p className="amt" style={{ fontSize: 'clamp(40px, 4.4vw, 64px)' }}>Start with a call.</p>
              <p className="sub">Not sure what you need yet? In 30 minutes we look at how the work moves today and we suggest the next step, even if it is “don’t build anything yet”.</p>
              <Link to="/booking" className="btn btn--primary" style={{ justifySelf: 'start' }}>Book a problem call</Link>
            </div>
          </div>
        )}
      </div>
      {modal && <Modal summary={summary} onClose={() => setModal(false)} />}
    </section>
  )
}

/* FAQ */
export function Faq() {
  const [log, setLog] = useState<{ q: number; typing: boolean }[]>([{ q: 0, typing: false }])
  const [q, setQ] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const ask = (i: number) => {
    setLog(l => [...l, { q: i, typing: true }])
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(() => setLog(l => l.map((m, k) => (k === l.length - 1 ? { ...m, typing: false } : m))), reduce ? 0 : 700)
  }
  useEffect(() => { const el = end.current; if (el && el.parentElement) el.parentElement.scrollTop = el.parentElement.scrollHeight }, [log])
  const asked = new Set(log.map(m => m.q))
  return (
    <section className="sec" id="faq" aria-labelledby="faq-h">
      <div className="cw chat-faq">
        <div className="sec-head">
          <h2 id="faq-h" className="h2">Questions, answered.</h2>
          <p className="sub">Tap a question. We answer the way we do on WhatsApp: short and straight.</p>
          <div className="chat-qs">
            {FAQ.map((f, i) => (
              <button key={f.q} type="button" className={`chip${asked.has(i) ? ' is-asked' : ''}`} onClick={() => ask(i)}>{f.q}</button>
            ))}
          </div>
        </div>
        <div className="chat">
          <div className="chat__top"><span className="chat__av">cbm</span><div><b>CreatedByMohit</b><small>Usually replies within a business day</small></div></div>
          <div className="chat__log" role="log" aria-live="polite">
            {log.map((m, k) => (
              <div key={k} className="chat__pair">
                <p className="chat__b chat__b--me">{FAQ[m.q].q}</p>
                {m.typing ? <p className="chat__b chat__typing" aria-label="Typing"><i /><i /><i /></p> : <p className="chat__b">{FAQ[m.q].a}</p>}
              </div>
            ))}
            <div ref={end} />
          </div>
          <form className="chat__in" onSubmit={e => { e.preventDefault(); openWA(q ? `Hi, I have a question: ${q}` : 'Hi, I have a question.') }}>
            <input aria-label="Your own question" value={q} onChange={e => setQ(e.target.value)} placeholder="Ask your own question…" />
            <button type="submit" className="btn btn--primary">Send on WhatsApp</button>
          </form>
        </div>
      </div>
    </section>
  )
}

/* Intake form */
type Turn = { q: string; a: string }

export function Intake() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [detail, setDetail] = useState('')
  const [bizName, setBizName] = useState('')
  const [problem, setProblem] = useState('')
  const [business, setBusiness] = useState('')
  const [budget, setBudget] = useState('')
  const [sent, setSent] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const step = turns.length

  // the "I'd like to talk about..." buttons elsewhere on the page fill in answers
  useEffect(() => {
    const on = (e: Event) => {
      const { group, value } = (e as CustomEvent<{ group: PickGroup; value: string }>).detail
      if (group === 'problem') setProblem(value)
      if (group === 'business') setBusiness(value)
      if (group === 'budget') setBudget(value)
    }
    window.addEventListener('cbm:pick', on)
    return () => window.removeEventListener('cbm:pick', on)
  }, [])
  useEffect(() => { const el = log.current; if (el) el.scrollTop = el.scrollHeight }, [turns, sent])

  const QS = ['What is slowing your business down?', 'What kind of business is it?', 'Roughly what budget do you have in mind?', 'Where should we reply?']
  const answer = (a: string) => setTurns(t => [...t, { q: QS[t.length], a }])
  const undo = () => setTurns(t => t.slice(0, -1))

  const chips = (list: string[], val: string, set: (v: string) => void) => (
    <div className="chips">{list.map(c => <button key={c} type="button" className="chip" aria-pressed={val === c} onClick={() => { set(c); answer(c + (list === PROBLEM_CHIPS && detail ? `. ${detail}` : '')) }}>{c}</button>)}</div>
  )

  const finish = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const text = [
      'Hi, here is my problem.',
      `Problem: ${problem || turns[0]?.a || 'Not picked'}${detail ? `. ${detail}` : ''}`,
      `Business: ${business || turns[1]?.a || 'Not picked'}${bizName ? ` (${bizName})` : ''}`,
      `Budget: ${budget || turns[2]?.a || 'Not sure yet'}`,
      `Name: ${f.get('name')}`,
      `Contact: ${f.get('contact')}`,
      sourceLine(),
    ].filter(Boolean).join('\n')
    setSent(text)
    sendLead('contact', { name: String(f.get('name') || ''), contact: String(f.get('contact') || ''), problem: problem || turns[0]?.a || '', business: business || turns[1]?.a || '', business_name: bizName, budget: budget || turns[2]?.a || '', note: detail, hp: String(f.get('hp_check') || '') })
    answer(`${f.get('name')}, ${f.get('contact')}`)
  }

  return (
    <section className="sec" id="contact" aria-labelledby="contact-h">
      <div className="cw talkwrap">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="contact-h" className="h2">Tell us the problem. We’ll take it from there.</h2>
          <p className="sub">Four quick questions, then pick how you want to continue: book a time or send it on WhatsApp. We reply within one business day.</p>
          <ul className="talkwrap__pts">
            <li className="tick">First call is free</li>
            <li className="tick">No technical words needed</li>
            <li className="tick">You see the price before anything is built</li>
          </ul>
        </div>
        <div className="chat chat--form" id="form">
          <div className="chat__top"><span className="chat__av">cbm</span><div><b>CreatedByMohit</b><small>Usually replies within a business day</small></div></div>
          <div className="chat__log" ref={log} role="log" aria-live="polite">
            <p className="chat__b">Hi! We’ll ask four quick things so the first call is useful.</p>
            {turns.map((t, i) => (
              <div key={i} className="chat__pair">
                <p className="chat__b">{t.q}</p>
                <p className="chat__b chat__b--me">{t.a}</p>
              </div>
            ))}
            {step < 4 && <p className="chat__b chat__b--ask" key={`ask${step}`}>{QS[step]}</p>}
            {step === 4 && (
              <div className="chat__pair">
                <p className="chat__b">Thanks. How would you like to continue?</p>
                <div className="ending">
                  {CALENDAR_URL
                    ? <a className="btn btn--primary" href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" onClick={() => sendLead('calendar', { note: 'Opened the booking calendar from the contact section' })}>Pick a time</a>
                    : <Link className="btn btn--primary" to="/booking">Pick a time</Link>}
                  <button type="button" className="btn" onClick={() => openWA(sent)}>Send on WhatsApp</button>
                  <a className="btn" href={`mailto:${EMAIL}?subject=${encodeURIComponent('My problem')}&body=${encodeURIComponent(sent)}`}>Send by email</a>
                </div>
              </div>
            )}
          </div>
          <div className="chat__ans">
            {step === 0 && (<>
              {chips(PROBLEM_CHIPS, problem, setProblem)}
              <label className="field2"><span>Anything to add? (optional)</span><input type="text" value={detail} onChange={e => setDetail(e.target.value)} placeholder="Leads come in at night and we reply next morning." /></label>
            </>)}
            {step === 1 && (<>
              {chips(BUSINESS_CHIPS, business, setBusiness)}
              <label className="field2"><span>Business name (optional)</span><input type="text" value={bizName} onChange={e => setBizName(e.target.value)} autoComplete="organization" /></label>
            </>)}
            {step === 2 && chips(BUDGET_CHIPS, budget, setBudget)}
            {step === 3 && (
              <form onSubmit={finish} className="chat__form">
                <label className="field2"><span>Your name</span><input name="name" type="text" required autoComplete="name" /></label>
                <label className="field2"><span>WhatsApp number or email</span><input name="contact" type="text" required autoComplete="tel" /></label>
                <input name="hp_check" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden className="hp" />
                <button type="submit" className="btn btn--primary">Continue</button>
              </form>
            )}
            {step === 4 && <p className="cap">Nothing is sent until you choose an option above.</p>}
            {step > 0 && <button type="button" className="chat__undo" onClick={undo}>Change my last answer</button>}
          </div>
        </div>
      </div>
    </section>
  )
}
