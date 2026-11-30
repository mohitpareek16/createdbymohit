import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { getAllWebsites } from '../../data/websites'
import { FAQ, INCLUDES, PROBLEM_CHIPS, BUSINESS_CHIPS, BUDGET_CHIPS } from '../../data/home'
import { EMAIL, CALENDAR_URL, CALENDAR_EMBED, whatsappLink } from '../../data/studio'
import type { PickGroup } from '../../lib/pick'

const openWA = (text: string) => window.open(whatsappLink(text), '_blank', 'noopener')

/* Work: collapsing cards */
const WORK_GROUPS: { label: string; industries: string[] }[] = [
  { label: 'Brands & agencies', industries: ['Marketing & Media', 'Marketing', 'Digital Marketing', 'Creator Economy', 'Commerce', 'Food & Beverage', 'Technology & Media'] },
  { label: 'Travel & events', industries: ['Travel & Hospitality', 'Travel & Tourism', 'Events & Entertainment'] },
  { label: 'Products & platforms', industries: ['Technology', 'Technology & Engineering', 'Technology & Education', 'Education & Technology', 'Education & Publishing', 'Agriculture & Technology', 'Finance & Investment', 'Real Estate & Rentals'] },
  { label: 'Community', industries: ['Social Impact', 'Spirituality & Wellness', 'Culture & Spirituality', 'Culture & Community', 'Arts & Culture', 'Health & Wellness'] },
]

export function Work() {
  const all = getAllWebsites()
  const groups = WORK_GROUPS.map(g => ({ ...g, items: all.filter(p => g.industries.includes(p.industry)) })).filter(g => g.items.length)
  const [on, setOn] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = (on + (e.key === 'ArrowRight' ? 1 : -1) + groups.length) % groups.length
    setOn(n); tabs.current[n]?.focus()
  }
  const g = groups[on]
  return (
    <section className="sec" id="work" aria-labelledby="work-h" style={{ background: 'var(--bg)', borderTop: '1px solid var(--line)' }}>
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="work-h" className="h2">Real work, live today.</h2>
          <p className="sub">{all.length} websites and products for founders, brands and teams in India and abroad. Browse by kind of work.</p>
        </div>
        <div className="seg2" role="tablist" aria-label="Kind of work" onKeyDown={onKey} style={{ marginTop: 32 }}>
          {groups.map((x, i) => (
            <button key={x.label} ref={el => { tabs.current[i] = el }} role="tab" id={`wtab-${i}`} aria-selected={i === on} aria-controls="wpanel" tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)}>{x.label} <span className="wk-n">{x.items.length}</span></button>
          ))}
        </div>
        <ul id="wpanel" role="tabpanel" aria-labelledby={`wtab-${on}`} className="wk">
          {g.items.map(p => (
            <li key={p.slug} className="wk__item">
              <span className="wk__dot" style={{ background: p.accentColor }} aria-hidden />
              <h3>{p.title}</h3>
              <p className="wk__meta">{p.category}, {p.year}</p>
              <p className="wk__what">{p.description}</p>
              <a href={p.url} target="_blank" rel="noopener noreferrer">Visit the site<span className="sr-only"> for {p.title}</span></a>
            </li>
          ))}
        </ul>
        <p className="sub" style={{ marginTop: 32 }}>Your business could be next. <a href="#contact" className="link">Tell us your problem</a></p>
      </div>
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
    openWA([`Hi, I'd like to start a project.`, summary, `Name: ${f.get('name')}`, `Phone: ${phone}`, f.get('email') ? `Email: ${f.get('email')}` : ''].filter(Boolean).join('\n'))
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

export function Pricing() {
  const [tab, setTab] = useState<'custom' | 'unsure'>('custom')
  const [lakh, setLakh] = useState(3)
  const [speed, setSpeed] = useState(SPEEDS[0])
  const [req, setReq] = useState('')
  const [modal, setModal] = useState(false)
  const amount = lakh >= 25 ? '₹25 lakh+' : `₹${lakh} lakh`
  const summary = `Budget: ${amount}. Speed: ${speed}.${req ? ` Needs: ${req}` : ''}`
  return (
    <section className="sec" id="pricing" aria-labelledby="price-h">
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="price-h" className="h2">Clear prices, before we build.</h2>
          <p className="sub">Most projects start from ₹1 lakh. The final price depends on what we build and how fast you need it.</p>
        </div>
        <div className="price">
          <div>
            <div className="seg2" role="tablist" aria-label="Pricing">
              <button role="tab" aria-selected={tab === 'custom'} onClick={() => setTab('custom')}>Custom project</button>
              <button role="tab" aria-selected={tab === 'unsure'} onClick={() => setTab('unsure')}>Not sure yet</button>
            </div>
            {tab === 'custom' ? (
              <div style={{ display: 'grid', gap: 20 }}>
                <div>
                  <p className="amt" id="amt" aria-live="polite">{amount}</p>
                  <label className="cap" htmlFor="budget">Your budget</label>
                  <input id="budget" className="range" type="range" min={1} max={25} step={1} value={lakh} onChange={e => setLakh(Number(e.target.value))} aria-valuetext={amount} />
                </div>
                <div className="field2"><span>How fast do you need it?</span>
                  <div className="seg2" role="group" aria-label="Speed">{SPEEDS.map(s => <button key={s} type="button" aria-selected={speed === s} aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}</button>)}</div>
                </div>
                <label className="field2"><span>What should it do? (optional)</span><textarea rows={3} value={req} onChange={e => setReq(e.target.value)} placeholder="Bookings on WhatsApp, a dashboard for daily sales…" /></label>
                <button type="button" className="btn btn--primary" style={{ justifySelf: 'start' }} onClick={() => setModal(true)}>Start the project</button>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 20, marginTop: 28 }}>
                <p className="amt" style={{ fontSize: 'clamp(40px, 4.4vw, 64px)' }}>Start with a call.</p>
                <p className="sub">Not sure what you need yet? In 30 minutes we look at how the work moves today and we suggest the next step, even if it is “don’t build anything yet”.</p>
                <Link to="/booking" className="btn btn--primary" style={{ justifySelf: 'start' }}>Book a problem call</Link>
              </div>
            )}
          </div>
          <div>
            <h3>Every project includes</h3>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 14, marginTop: 20 }}>{INCLUDES.map(x => <li key={x} className="tick">{x}</li>)}</ul>
          </div>
        </div>
      </div>
      {modal && <Modal summary={summary} onClose={() => setModal(false)} />}
    </section>
  )
}

/* FAQ */
export function Faq() {
  const [open, setOpen] = useState(0)
  const [q, setQ] = useState('')
  return (
    <section className="sec" id="faq" aria-labelledby="faq-h" style={{ background: 'var(--bg)', borderTop: '1px solid var(--line)' }}>
      <div className="cw faq2">
        <div className="sec-head">
          <h2 id="faq-h" className="h2">Questions, answered.</h2>
          <div className="card ask">
            <h3>Ask on WhatsApp</h3>
            <textarea aria-label="Your question" id="askq" rows={3} value={q} onChange={e => setQ(e.target.value)} placeholder="Can you connect our booking form to WhatsApp?"
              style={{ width: '100%', padding: '12px 16px', borderRadius: 14, border: '1px solid var(--line2)', background: 'var(--bg2)', color: 'var(--ink)', font: '400 16px/1.4 var(--font-body)', resize: 'vertical' }} />
            <button type="button" className="btn btn--primary" style={{ justifySelf: 'start' }} onClick={() => openWA(q ? `Hi, I have a question: ${q}` : 'Hi, I have a question.')}>Ask on WhatsApp</button>
          </div>
        </div>
        <div id="faqlist" className="sec-head" style={{ borderTop: '1px solid var(--line)' }}>
          {FAQ.map((f, i) => (
            <div key={f.q} className={`faqi${open === i ? ' is-open' : ''}`}>
              <button type="button" aria-expanded={open === i} aria-controls={`fa-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}
                <span className="faqi__plus" aria-hidden><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M7 1v12M1 7h12" /></svg></span>
              </button>
              <div className="faqi__a" id={`fa-${i}`} role="region"><div><p>{f.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* Intake form */
export function Intake() {
  const [step, setStep] = useState(0)
  const [problem, setProblem] = useState('')
  const [detail, setDetail] = useState('')
  const [business, setBusiness] = useState('')
  const [bizName, setBizName] = useState('')
  const [budget, setBudget] = useState('')
  const [sent, setSent] = useState('')

  useEffect(() => {
    const on = (e: Event) => {
      const { group, value } = (e as CustomEvent<{ group: PickGroup; value: string }>).detail
      if (group === 'problem') setProblem(value)
      if (group === 'business') { setBusiness(value); setStep(s => Math.max(s, 1)) }
      if (group === 'budget') setBudget(value)
    }
    window.addEventListener('cbm:pick', on)
    return () => window.removeEventListener('cbm:pick', on)
  }, [])

  const chips = (list: string[], val: string, set: (v: string) => void) => (
    <div className="chips">{list.map(c => <button key={c} type="button" className="chip" aria-pressed={val === c} onClick={() => set(c)}>{c}</button>)}</div>
  )

  const finish = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const text = [
      'Hi, here is my problem.',
      `Problem: ${problem || 'Not picked'}${detail ? `. ${detail}` : ''}`,
      `Business: ${business || 'Not picked'}${bizName ? ` (${bizName})` : ''}`,
      `Budget: ${budget || 'Not sure yet'}`,
      `Name: ${f.get('name')}`,
      `Contact: ${f.get('contact')}`,
    ].join('\n')
    setSent(text)
    openWA(text)
  }

  const Nav2 = ({ next, ok = true }: { next?: boolean; ok?: boolean }) => (
    <div className="pane__nav">
      {step > 0 ? <button type="button" className="btn" onClick={() => setStep(step - 1)}>Back</button> : <span />}
      {next && <button type="button" className="btn btn--primary" disabled={!ok} onClick={() => setStep(step + 1)}>Next</button>}
    </div>
  )

  return (
    <section className="sec" id="contact" aria-labelledby="contact-h">
      <div className="cw">
        <div className="sec-head" style={{ display: 'grid', gap: 20 }}>
          <h2 id="contact-h" className="h2">Book a call, or tell us the problem.</h2>
          <p className="sub">Pick a time for a free 30-minute call, or answer four quick questions and we’ll come back to you on WhatsApp within one business day.</p>
        </div>
        <div className="book">
          <div className="book__call" id="book">
            <h3>Book a 30-minute problem call</h3>
            <p className="sub" style={{ marginTop: 10 }}>We look at how the work moves today and suggest a next step, even if it is “don’t build anything yet”. Free, online, no preparation needed.</p>
            {CALENDAR_URL && CALENDAR_EMBED
              ? <iframe title="Book a 30-minute problem call" src={CALENDAR_URL} className="cal-embed" loading="lazy" />
              : CALENDAR_URL
                ? <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="btn btn--primary" style={{ marginTop: 24 }}>Choose a time</a>
                : <Link to="/booking" className="btn btn--primary" style={{ marginTop: 24 }}>Choose a time</Link>}
          </div>
          <div className="intake" id="form">
          <div className="prog" aria-hidden>{[0, 1, 2, 3].map(i => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
          <p className="cap" style={{ marginBottom: 12 }}>Step {step + 1} of 4</p>
          {step === 0 && (
            <div className="pane" key="p0">
              <h3>What’s slowing your business down?</h3>
              {chips(PROBLEM_CHIPS, problem, setProblem)}
              <label className="field2"><span>Anything to add? (optional)</span><textarea rows={2} value={detail} onChange={e => setDetail(e.target.value)} placeholder="Leads come in at night and we reply next morning." /></label>
              <Nav2 next ok={!!problem} />
            </div>
          )}
          {step === 1 && (
            <div className="pane" key="p1">
              <h3>What kind of business is it?</h3>
              {chips(BUSINESS_CHIPS, business, setBusiness)}
              <label className="field2"><span>Business name (optional)</span><input type="text" value={bizName} onChange={e => setBizName(e.target.value)} autoComplete="organization" /></label>
              <Nav2 next ok={!!business} />
            </div>
          )}
          {step === 2 && (
            <div className="pane" key="p2">
              <h3>Roughly what budget do you have in mind?</h3>
              {chips(BUDGET_CHIPS, budget, setBudget)}
              <p className="cap">Most projects start from ₹1 lakh. You see the exact price before anything is built.</p>
              <Nav2 next ok={!!budget} />
            </div>
          )}
          {step === 3 && (
            <form className="pane" key="p3" onSubmit={finish}>
              <h3>Where should we reply?</h3>
              <div className="form2">
                <label className="field2"><span>Your name</span><input name="name" type="text" required autoComplete="name" /></label>
                <label className="field2"><span>WhatsApp number or email</span><input name="contact" type="text" required autoComplete="tel" /></label>
              </div>
              <div className="pane__nav">
                <button type="button" className="btn" onClick={() => setStep(2)}>Back</button>
                <button type="submit" className="btn btn--primary">Send on WhatsApp</button>
              </div>
              {sent && (
                <div role="status" className="card" style={{ padding: 20, display: 'grid', gap: 10 }}>
                  <p>Your message is ready in WhatsApp. Prefer email?</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <a className="btn" href={`mailto:${EMAIL}?subject=${encodeURIComponent('My problem')}&body=${encodeURIComponent(sent)}`}>Send by email</a>
                    <button type="button" className="btn" onClick={() => { navigator.clipboard?.writeText(sent).catch(() => {}) }}>Copy the message</button>
                  </div>
                </div>
              )}
            </form>
          )}
          </div>
        </div>
      </div>
    </section>
  )
}
