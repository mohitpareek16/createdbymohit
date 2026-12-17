import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { CALENDAR_URL, CALENDAR_EMBED, EMAIL, WHATSAPP_NUMBER } from '../data/studio'
import { sendLead } from '../lib/leads'
import { sourceLine } from '../lib/attribution'
import { backendReady, fetchSlots, bookCall, type SlotDay } from '../lib/booking'

const TITLE = 'Book a 30-minute problem call'
const DESC = 'Tell us what keeps going wrong. We’ll look at how the work moves today and suggest a next step.'

const STEPS = [
  { t: 'The call', d: '30 minutes. You tell us what keeps going wrong, and we walk through how the work moves today.' },
  { t: 'Find the problems', d: 'We map where time, money or customers are being lost, and separate the causes from the symptoms.' },
  { t: 'Propose solutions', d: 'You get a short written proposal: what to change, what to build, what it costs and how long it takes.' },
  { t: 'Your team finalises', d: 'We agree the scope together. Nothing is built until your team is happy with the plan.' },
  { t: 'Implement and deliver', d: 'We design, build, connect and hand it over working, with your team trained to use it.' },
]

const TIMES = ['11:00', '12:30', '15:00', '16:30', '18:00']

function nextDays(n: number) {
  const out: Date[] = []
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0) out.push(new Date(d))
  }
  return out
}

function SlotRequest() {
  const days = useMemo(() => nextDays(10), [])
  const [day, setDay] = useState(0)
  const [time, setTime] = useState(TIMES[0])
  const [sent, setSent] = useState(false)
  const fmt = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const msg = [
      `Hi, I'd like to book a 30-minute problem call.`,
      `Preferred slot: ${fmt(days[day])}, ${time} IST`,
      `Name: ${f.get('name')}`,
      `Email: ${f.get('email')}`,
      f.get('company') ? `Company: ${f.get('company')}` : '',
      `What keeps going wrong: ${f.get('problem')}`,
      sourceLine(),
    ].filter(Boolean).join('\n')
    sendLead('call', { name: String(f.get('name') || ''), contact: String(f.get('email') || ''), business_name: String(f.get('company') || ''), problem: String(f.get('problem') || ''), note: `${fmt(days[day])}, ${time} IST`, hp: String(f.get('hp_check') || '') })
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
    setSent(true)
  }

  return (
    <form className="form" onSubmit={submit}>
      <fieldset className="slot-set">
        <legend className="field-legend">Pick a day</legend>
        <div className="slot-row">
          {days.map((d, i) => (
            <button key={d.toISOString()} type="button" className={`slot${i === day ? ' is-on' : ''}`} aria-pressed={i === day} onClick={() => setDay(i)}>{fmt(d)}</button>
          ))}
        </div>
      </fieldset>
      <fieldset className="slot-set">
        <legend className="field-legend">Pick a time (India, UTC +5:30)</legend>
        <div className="slot-row">
          {TIMES.map(t => (
            <button key={t} type="button" className={`slot${t === time ? ' is-on' : ''}`} aria-pressed={t === time} onClick={() => setTime(t)}>{t}</button>
          ))}
        </div>
      </fieldset>
      <div className="form__two">
        <label className="field"><span>Name</span><input type="text" name="name" required autoComplete="name" /></label>
        <label className="field"><span>Email</span><input type="email" name="email" required autoComplete="email" inputMode="email" /></label>
      </div>
      <label className="field"><span>Company (optional)</span><input type="text" name="company" autoComplete="organization" /></label>
      <input name="hp_check" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden className="hp" />
      <label className="field"><span>What keeps going wrong?</span>
        <textarea name="problem" required rows={3} placeholder="Orders get re-typed into three tools and follow-ups slip." />
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-md)' }}>
        <button type="submit" className="btn btn--primary">Request {fmt(days[day])}, {time}</button>
        <a className="link" href={`mailto:${EMAIL}?subject=${encodeURIComponent('30-minute problem call')}`}>Or email instead</a>
      </div>
      <p className="form__status" role="status">
        {sent ? 'Your request is ready in WhatsApp. Send it and we’ll confirm the slot within one working day.' : 'The slot is held once we confirm it on WhatsApp or email.'}
      </p>
    </form>
  )
}

function BackendBooking({ onFail }: { onFail: () => void }) {
  const [days, setDays] = useState<SlotDay[] | null>(null)
  const [day, setDay] = useState(0)
  const [time, setTime] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<{ when: string; meet: string } | null>(null)
  const load = () => fetchSlots().then(d => { setDays(d); setDay(0); setTime('') }).catch(onFail)
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!days || !time) { setErr('Please pick a time.'); return }
    const f = new FormData(e.currentTarget)
    setBusy(true); setErr('')
    const r = await bookCall({ name: String(f.get('name') || ''), email: String(f.get('email') || ''), phone: String(f.get('phone') || ''), company: String(f.get('company') || ''), problem: String(f.get('problem') || ''), date: days[day].date, time, hp: String(f.get('hp_check') || '') })
    setBusy(false)
    if (r.ok) setDone({ when: r.when, meet: r.meet })
    else { setErr(r.error); if (r.taken) load() }
  }

  if (done) {
    return (
      <div className="form" role="status">
        <h3 style={{ margin: 0 }}>You are booked.</h3>
        <p style={{ margin: 0 }}>{done.when}. A calendar invite and a confirmation email are on their way to you.</p>
        {done.meet && <p style={{ margin: 0 }}><a className="link" href={done.meet} target="_blank" rel="noopener noreferrer">Open your video link</a></p>}
        <p className="muted" style={{ margin: 0 }}>Need to change the time? Reply to the confirmation email.</p>
      </div>
    )
  }
  if (!days) return <p className="muted" role="status">Loading free times…</p>
  if (!days.length) return <p className="muted">No free times in the next two weeks. Please message us on WhatsApp and we will find one.</p>
  return (
    <form className="form" onSubmit={submit}>
      <fieldset className="slot-set">
        <legend className="field-legend">Pick a day</legend>
        <div className="slot-row">
          {days.map((d, i) => <button key={d.date} type="button" className={`slot${i === day ? ' is-on' : ''}`} aria-pressed={i === day} onClick={() => { setDay(i); setTime('') }}>{d.label}</button>)}
        </div>
      </fieldset>
      <fieldset className="slot-set">
        <legend className="field-legend">Pick a time (India, UTC +5:30)</legend>
        <div className="slot-row">
          {days[day].slots.map(t => <button key={t} type="button" className={`slot${t === time ? ' is-on' : ''}`} aria-pressed={t === time} onClick={() => setTime(t)}>{t}</button>)}
        </div>
      </fieldset>
      <div className="form__two">
        <label className="field"><span>Name</span><input type="text" name="name" required autoComplete="name" /></label>
        <label className="field"><span>Email</span><input type="email" name="email" required autoComplete="email" inputMode="email" /></label>
      </div>
      <div className="form__two">
        <label className="field"><span>WhatsApp number (optional)</span><input type="tel" name="phone" autoComplete="tel" inputMode="tel" /></label>
        <label className="field"><span>Company (optional)</span><input type="text" name="company" autoComplete="organization" /></label>
      </div>
      <input name="hp_check" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden className="hp" />
      <label className="field"><span>What keeps going wrong?</span>
        <textarea name="problem" required rows={3} placeholder="Orders get re-typed into three tools and follow-ups slip." />
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-md)' }}>
        <button type="submit" className="btn btn--primary" disabled={busy || !time}>{busy ? 'Booking…' : time ? `Book ${days[day].label}, ${time}` : 'Pick a time to book'}</button>
        <a className="link" href={`mailto:${EMAIL}?subject=${encodeURIComponent('30-minute problem call')}`}>Or email instead</a>
      </div>
      <p className="form__status" role="status">{err || 'You get a calendar invite and a confirmation email straight away.'}</p>
    </form>
  )
}

export default function CallPage() {
  const [backendOk, setBackendOk] = useState(backendReady)
  return (
    <main>
      <SEO title={`${TITLE} | CreatedByMohit`} description={DESC} canonical="/booking" image="https://createdbymohit.com/og/booking.png" />
      <Nav />
      <section className="proof page-hero" aria-labelledby="call-head">
        <div className="container page-hero__grid">
          <div>
            <h1 id="call-head">{TITLE.replace('30-minute', '30\u2011minute')}</h1>
            <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>{DESC}</p>
          </div>
          <dl className="facts" style={{ marginTop: 0, alignSelf: 'end' }}>
            <div><dt>30 min</dt><dd>Online, on a video or WhatsApp call</dd></div>
            <div><dt>You bring</dt><dd>The problem, in your own words</dd></div>
            <div><dt>You leave with</dt><dd>A clear next step, even if it’s “don’t build anything yet”</dd></div>
          </dl>
        </div>
      </section>

      <section className="q" id="book" aria-labelledby="book-head">
        <div className="container contact">
          <div>
            <h2 id="book-head">Choose a time</h2>
            <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>Monday to Saturday. If none of these work, write the time that does in your message.</p>
          </div>
          {backendOk
            ? <BackendBooking onFail={() => setBackendOk(false)} />
            : CALENDAR_URL && CALENDAR_EMBED
            ? <iframe title="Book a 30-minute problem call" src={CALENDAR_URL} className="cal-embed" loading="lazy" />
            : CALENDAR_URL
              ? (
                <div style={{ display: 'grid', gap: 'var(--space-lg)', alignContent: 'start' }}>
                  <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="btn btn--primary" style={{ justifySelf: 'start' }} onClick={() => sendLead('calendar', { note: 'Opened the booking calendar from the booking page' })}>Open the calendar and pick a time</a>
                  <p className="muted">It opens our Google booking page: you choose a 30-minute slot and get a Google Meet link by email. Prefer WhatsApp? Request a slot below.</p>
                  <SlotRequest />
                </div>
              )
              : <SlotRequest />}
        </div>
      </section>

      <section className="q q--band" aria-labelledby="after-head">
        <div className="container">
          <h2 id="after-head" style={{ marginBottom: 'var(--space-2xl)' }}>What happens after the call</h2>
          <ol className="steps">
            {STEPS.map(s => (
              <li key={s.t}>
                <h3>{s.t}</h3>
                <p className="muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Footer />
    </main>
  )
}
