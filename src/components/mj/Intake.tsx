import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { sendLead } from '../../lib/leads'
import { sourceLine } from '../../lib/attribution'
import { PROBLEM_CHIPS, BUSINESS_CHIPS, BUDGET_CHIPS } from '../../data/home'
import { EMAIL, CALENDAR_URL, whatsappLink } from '../../data/studio'
import type { PickGroup } from '../../lib/pick'

const openWA = (text: string) => window.open(whatsappLink(text), '_blank', 'noopener')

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
