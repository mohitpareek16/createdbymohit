import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Nav'
import SEO from '../components/SEO'
import Explainer from '../components/Explainer'
import { COURSE, whatsappLink } from '../data/studio'
import { sendLead } from '../lib/leads'
import { track, pixel } from '../lib/analytics'
import '../learn.css'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
const END = new Date(COURSE.prelaunchEnds).getTime()

function useCountdown() {
  const [left, setLeft] = useState(() => Math.max(0, END - Date.now()))
  useEffect(() => {
    const t = window.setInterval(() => setLeft(Math.max(0, END - Date.now())), 1000)
    return () => window.clearInterval(t)
  }, [])
  const s = Math.floor(left / 1000)
  return { open: left > 0, d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}
const two = (n: number) => String(n).padStart(2, '0')

function validPhone(v: string) { return /^\+?\d{10,14}$/.test(v.replace(/[\s-]/g, '')) }

/* Step 1 before checkout: capture the lead, then send them to the checkout. */
function ReserveModal({ where, price, onClose }: { where: string; price: number; onClose: () => void }) {
  const [err, setErr] = useState('')
  const [phase, setPhase] = useState<'form' | 'going' | 'noLink'>('form')
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLInputElement>('input')?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus() }
  }, [onClose])
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const phone = String(f.get('phone') || '').replace(/[\s-]/g, '')
    if (!validPhone(phone)) { setErr('Enter your WhatsApp number with 10 digits (add the country code if it is not India).'); return }
    setErr('')
    sendLead('course', { name: String(f.get('name') || ''), contact: String(f.get('email') || ''), phone, note: `Reserve seat (${where}). Price ${inr(price)}`, hp: String(f.get('hp_check') || '') })
    pixel('Lead'); pixel('InitiateCheckout', { value: price, currency: 'INR' }); track('course_checkout', { where })
    if (COURSE.checkoutUrl) {
      setPhase('going')
      window.setTimeout(() => { window.location.href = COURSE.checkoutUrl }, 900)
    } else setPhase('noLink')
  }
  return (
    <div className="ln-modal" role="dialog" aria-modal="true" aria-labelledby="ln-m-h">
      <div className="ln-modal__bg" onClick={onClose} />
      <div className="ln-modal__box" ref={box}>
        <button type="button" className="ln-x" onClick={onClose} aria-label="Close">×</button>
        {phase === 'form' && (
          <form onSubmit={submit}>
            <h2 id="ln-m-h">Reserve your seat for {inr(price)}</h2>
            <p className="ln-m-sub">Step 1 of 2. Tell us where to send your confirmation. Next you go straight to the secure checkout.</p>
            <label>Name<input name="name" required autoComplete="name" /></label>
            <label>Email<input type="email" name="email" required autoComplete="email" inputMode="email" /></label>
            <label>WhatsApp number<input type="tel" name="phone" required autoComplete="tel" inputMode="tel" placeholder="9876543210" /></label>
            <input name="hp_check" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden className="hp" />
            {err && <p className="ln-err" role="alert">{err}</p>}
            <button type="submit" className="ln-btn ln-btn--lime">Continue to checkout</button>
            <p className="ln-m-fine">Your WhatsApp invite and course updates come to this number. We never share it.</p>
          </form>
        )}
        {phase === 'going' && <div className="ln-m-done" role="status"><h2 id="ln-m-h">Taking you to checkout…</h2><p>If nothing happens, <a href={COURSE.checkoutUrl}>tap here</a>.</p></div>}
        {phase === 'noLink' && (
          <div className="ln-m-done" role="status">
            <h2 id="ln-m-h">You are on the list.</h2>
            <p>We will WhatsApp you the checkout link in a few minutes.</p>
            <a className="ln-btn ln-btn--lime" href={whatsappLink(`Hi, I reserved a seat for ${COURSE.name}. Please send the checkout link.`)} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
          </div>
        )}
      </div>
    </div>
  )
}

/* A gentle sheet for people about to leave. Never blocks leaving, shows once per visit. */
function ReminderSheet({ price, onClose }: { price: number; onClose: () => void }) {
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const phone = String(f.get('phone') || '').replace(/[\s-]/g, '')
    if (!validPhone(phone)) { setErr('Enter a valid WhatsApp number.'); return }
    sendLead('course_reminder', { name: String(f.get('name') || ''), phone, note: 'Asked for a reminder before the price rises', hp: String(f.get('hp_check') || '') })
    pixel('Lead'); track('course_reminder')
    setDone(true)
  }
  return (
    <div className="ln-sheet" role="dialog" aria-labelledby="ln-s-h">
      <button type="button" className="ln-x" onClick={onClose} aria-label="Close">×</button>
      {done ? (
        <div role="status"><h2 id="ln-s-h">Done.</h2><p>We will message you on WhatsApp before the {inr(price)} price ends.</p></div>
      ) : (
        <form onSubmit={submit}>
          <h2 id="ln-s-h">Not ready yet?</h2>
          <p>Get a WhatsApp reminder before the {inr(price)} pre-launch price ends on 25 December.</p>
          <div className="ln-sheet__row">
            <input name="name" placeholder="Name" autoComplete="name" aria-label="Name" />
            <input name="phone" type="tel" placeholder="WhatsApp number" required autoComplete="tel" inputMode="tel" aria-label="WhatsApp number" />
          </div>
          <input name="hp_check" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" aria-hidden className="hp" />
          {err && <p className="ln-err" role="alert">{err}</p>}
          <button type="submit" className="ln-btn ln-btn--lime">Remind me</button>
        </form>
      )}
    </div>
  )
}

const SYSTEMS = [
  { t: 'Inbound', d: 'Set up your website and profile so the right people find you and ask for a call.' },
  { t: 'SEO and AEO content', d: 'Write articles that rank on Google and get quoted by AI assistants.' },
  { t: 'Structured outreach', d: 'Reach the right people directly, with a clear routine you can repeat.' },
]
const STEPS = [
  ['Share your details', 'Name, email and WhatsApp number, so we can reach you.'],
  ['Pay on the secure checkout', 'You go straight to checkout. UPI works.'],
  ['Get your payment email and WhatsApp invite', 'You get the confirmation by email and the invite on WhatsApp.'],
  ['Course drops on ' + COURSE.launchDate, 'You get access the moment it goes live.'],
]
const FAQ = [
  ['When does the course start?', `It drops on ${COURSE.launchDate}. Pre-launch seats get access when it goes live.`],
  ['Why is it ' + inr(COURSE.prelaunchPrice) + ' now and ' + inr(COURSE.launchPrice) + ' later?', `Pre-launch seats are priced for early supporters. After ${COURSE.launchDate.replace(' 2026', '')} the price is ${inr(COURSE.launchPrice)}.`],
  ['Which AI tools does the playbook work with?', 'Claude, ChatGPT and Gemini. You upload one document and tell the AI where you are stuck.'],
  ['How do I pay?', 'After you share your details you go straight to a secure checkout page. UPI works.'],
  ['I have another question.', 'Message us on WhatsApp and we will answer.'],
]

export default function Learn() {
  const cd = useCountdown()
  const price = cd.open ? COURSE.prelaunchPrice : COURSE.launchPrice
  const [modal, setModal] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const engaged = useRef(false)
  engaged.current = Boolean(modal)

  useEffect(() => {
    pixel('ViewContent', { content_name: COURSE.name, value: price, currency: 'INR' })
    track('course_view')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Soft exit prompts. Desktop: the mouse leaves through the top. Phones: after a while, or a quick scroll back up.
  useEffect(() => {
    const seen = () => { try { return sessionStorage.getItem('cbm-learn-sheet') === '1' } catch { return false } }
    const show = () => {
      if (seen() || engaged.current) return
      try { sessionStorage.setItem('cbm-learn-sheet', '1') } catch { /* ignore */ }
      setSheet(true); track('course_sheet_shown')
    }
    const start = Date.now()
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0 && Date.now() - start > 8000) show() }
    document.addEventListener('mouseleave', onLeave)
    const touch = window.matchMedia('(pointer: coarse)').matches
    let timer = 0, lastY = window.scrollY, maxY = 0
    if (touch) timer = window.setTimeout(show, 40000)
    const onScroll = () => {
      const y = window.scrollY; maxY = Math.max(maxY, y)
      if (touch && maxY > window.innerHeight * 1.5 && lastY - y > 280) show()
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { document.removeEventListener('mouseleave', onLeave); window.removeEventListener('scroll', onScroll); window.clearTimeout(timer) }
  }, [])

  const reserve = (where: string) => { track('reserve_open', { where }); setSheet(false); setModal(where) }

  return (
    <main className="ln">
      <SEO title="The 3-System Client Acquisition Blueprint | CreatedByMohit" description={`How I booked 3 qualified client inquiries in a single day and closed a ₹6 lakh deal. Pre-launch access for ${inr(COURSE.prelaunchPrice)}. Drops ${COURSE.launchDate}.`} canonical="/learn" />
      <header className="ln-top">
        <div className="cw ln-top__in">
          <Link to="/" aria-label="CreatedByMohit, home"><Logo /></Link>
          <button type="button" className="ln-btn ln-btn--dark ln-btn--sm" onClick={() => reserve('header')}>Reserve seat</button>
        </div>
      </header>

      <div className="ln-bar" role="region" aria-label="Pre-launch offer">
        {cd.open ? (
          <>
            <p><b>Pre-launch closes 25 Dec.</b> Price rises from {inr(COURSE.prelaunchPrice)} to {inr(COURSE.launchPrice)} at launch.</p>
            <p className="ln-count" aria-label="Time left">{two(cd.d)}<small>d</small> {two(cd.h)}<small>h</small> {two(cd.m)}<small>m</small> {two(cd.s)}<small>s</small></p>
          </>
        ) : <p><b>Pre-launch is over.</b> Launch price: {inr(COURSE.launchPrice)}.</p>}
      </div>

      <section className="ln-hero" aria-labelledby="ln-h">
        <div className="cw ln-hero__in">
          {COURSE.seatsLeft !== null && <p className="ln-seats"><b>Only {COURSE.seatsLeft} of {COURSE.seatsTotal}</b> pre-launch seats left</p>}
          <h1 id="ln-h">The 3-System Client Acquisition Blueprint</h1>
          <p className="ln-lead">How I booked <b>3 qualified client inquiries in a single day</b> and closed <b>one deal worth ₹6 lakh</b>. Get the exact step-by-step systems, plus an AI playbook that works with Claude, ChatGPT and Gemini.</p>
          <div className="ln-cta">
            <button type="button" className="ln-btn ln-btn--lime ln-btn--lg" onClick={() => reserve('hero')}>Reserve your seat for {inr(price)}</button>
            {cd.open && <p className="ln-save">Save {inr(COURSE.launchPrice - COURSE.prelaunchPrice)} before 25 December</p>}
          </div>
          <p className="ln-mini">Instant WhatsApp invite <i aria-hidden>·</i> No monthly fees <i aria-hidden>·</i> Lifetime access</p>
          {COURSE.videoUrl && <div className="ln-video"><Explainer title="Watch the 90-second breakdown" sub="How inbound, SEO and AEO content, and structured outreach work together." /></div>}
        </div>
      </section>

      <section className="ln-sec" aria-label="Results">
        <div className="cw">
          <ul className="ln-stats">
            <li><b>3</b><span>qualified inquiries booked in a single day</span></li>
            <li><b>₹6 lakh</b><span>one deal closed</span></li>
            <li><b>3</b><span>repeatable systems, AI-assisted</span></li>
          </ul>
          <p className="ln-fine">These are results from my own business. Yours will depend on your work and your market.</p>
          {COURSE.proofImages.length > 0 && <div className="ln-proof">{COURSE.proofImages.map(p => <img key={p.src} src={p.src} alt={p.alt} loading="lazy" />)}</div>}
        </div>
      </section>

      <section className="ln-sec ln-sec--alt" aria-labelledby="ln-sys-h">
        <div className="cw">
          <h2 id="ln-sys-h" className="ln-h2">Three systems. One playbook.</h2>
          <ul className="ln-cards">
            {SYSTEMS.map((s, i) => <li key={s.t}><span aria-hidden>{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
          </ul>
          <div className="ln-play">
            <div>
              <h3>The plug-and-play AI Master Playbook</h3>
              <p>Upload one structured Master System Document to Claude, ChatGPT or Gemini, tell it where you are stuck, and get the exact next step for your niche.</p>
            </div>
            <ul>
              <li><b>Forgot a step?</b> Ask your AI using the document and it maps out your next move.</li>
              <li><b>Works with any of them.</b> Tested prompts for inbound websites, SEO and AEO articles, and structured outreach.</li>
              <li><b>Included with every seat.</b></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="ln-sec" aria-labelledby="ln-how-h">
        <div className="cw">
          <h2 id="ln-how-h" className="ln-h2">What happens when you reserve</h2>
          <ol className="ln-steps">
            {STEPS.map(([t, d], i) => <li key={t}><span aria-hidden>{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}
          </ol>
        </div>
      </section>

      <section className="ln-sec ln-sec--alt" aria-labelledby="ln-faq-h">
        <div className="cw ln-faqwrap">
          <h2 id="ln-faq-h" className="ln-h2">Questions</h2>
          <div className="ln-faq">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      <section className="ln-final" aria-labelledby="ln-end-h">
        <div className="cw">
          <h2 id="ln-end-h">Your seat for {inr(price)}.</h2>
          <p>{cd.open ? `The price becomes ${inr(COURSE.launchPrice)} after 25 December.` : 'Join the launch batch.'}</p>
          <button type="button" className="ln-btn ln-btn--lime ln-btn--lg" onClick={() => reserve('final')}>Reserve your seat</button>
          <a className="ln-link" href={whatsappLink('Hi, I have a question about the 3-System Client Acquisition Blueprint.')} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { where: 'learn' })}>Or ask a question on WhatsApp</a>
        </div>
      </section>

      <div className="ln-sticky"><div><b>{inr(price)}</b><small>{cd.open ? 'pre-launch price' : 'launch price'}</small></div><button type="button" className="ln-btn ln-btn--lime" onClick={() => reserve('sticky')}>Reserve seat</button></div>

      {modal && <ReserveModal where={modal} price={price} onClose={() => setModal(null)} />}
      {sheet && !modal && <ReminderSheet price={COURSE.prelaunchPrice} onClose={() => setSheet(false)} />}
      <footer className="ln-foot">
        <div className="cw">
          <p>© 2026 CreatedByMohit</p>
          <p><Link to="/privacy">Privacy</Link> <Link to="/terms">Terms</Link> <a href={whatsappLink('Hi, I have a question about the course.')} target="_blank" rel="noopener noreferrer">Questions? WhatsApp us</a></p>
        </div>
      </footer>
    </main>
  )
}
