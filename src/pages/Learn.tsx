import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { COURSE } from '../data/studio'
import { FEATURED, getAllWebsites } from '../data/websites'
import { TESTIMONIALS } from '../data/testimonials'
import { sendLead } from '../lib/leads'
import { track, pixel } from '../lib/analytics'
import { season } from '../learn/seasons'
import Scene from '../learn/Scene'
import '../learn.css'
import '../learn/seasons.css'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
const END = new Date(COURSE.offerEnds).getTime()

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
            <p className="ln-m-sub">Step 1 of 2. Tell us where to send your confirmation. Next you go straight to the secure checkout.{!COURSE.isOpen && ` The course opens when ${COURSE.opensAt} students have joined.`}</p>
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
            <p>We will email you the checkout link in a few minutes.</p>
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
          <p>Get a WhatsApp reminder before the {inr(price)} price ends on {COURSE.offerEndsText}.</p>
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
  { t: 'The Inbound Funnel', k: 'Funnel 01', d: 'Clients find you and ask for the call.', icon: <svg viewBox="0 0 48 48" aria-hidden><rect x="5" y="9" width="38" height="30" rx="6" /><path d="M5 18h38M12 13.5h.01M17 13.5h.01" /></svg> },
  { t: 'The Content Funnel', k: 'Funnel 02', d: 'Your name shows up where buyers search.', icon: <svg viewBox="0 0 48 48" aria-hidden><path d="M6 38 18 26l8 8 16-18" /><path d="M32 16h10v10" /></svg> },
  { t: 'The Outreach Funnel', k: 'Funnel 03', d: 'Fill your calendar on your own schedule.', icon: <svg viewBox="0 0 48 48" aria-hidden><path d="M42 6 6 20l13 6 5 14 6-12z" /><path d="m19 26 23-20" /></svg> },
]
const FOR = ['Freelancers who want clients to come to them', 'Agency owners tired of chasing leads', 'Creators who want to turn attention into paid work', 'Business owners and founders who want a marketing funnel that runs without them', 'Consultants, coaches and service providers who need steady inbound enquiries', 'Marketers who want to build an outreach funnel that gets replies', 'Anyone building a content funnel to be found on Google and in AI answers', 'Sales and growth people who want a repeatable way to fill the pipeline']
const NOT = ['Anyone looking for a magic trick. You still do the work.', 'Anyone who will not use a website, content or outreach']
const INCLUDED = ['The Inbound, Content and Outreach Funnels', 'All free bonuses below, including the AI Master Playbook', 'Private WhatsApp channel', COURSE.isOpen ? 'Full access as soon as you join' : `Full access when the course opens, at ${COURSE.opensAt} paid students`, 'Lifetime access, no monthly fees']
const CRED = [{ v: '500+', l: 'students taught' }, { v: '50+', l: 'clients served' }, { v: '4 yrs', l: 'of experience' }, { v: '4+', l: 'cohorts and webinars' }]
const CLIENTS = FEATURED.map(sl => getAllWebsites().find(w => w.slug === sl)?.title).filter(Boolean) as string[]
const CLIENTS_ALL = getAllWebsites().map(w => w.title)
const PROOF = TESTIMONIALS.filter(t => t.approved)
const GIFTS = [
  { k: 'Bonus 01', t: 'Inbound Funnel Swipe File', d: 'Ready-to-copy pages and profile layouts for the Inbound Funnel.', tag: 'PDF' },
  { k: 'Bonus 02', t: 'Content Funnel Article Pack', d: 'Outlines and templates for articles that win search and AI answers.', tag: 'PDF' },
  { k: 'Bonus 03', t: 'Outreach Script Vault', d: 'Opening lines and follow-ups for the Outreach Funnel.', tag: 'PDF' },
  { k: 'Bonus 04', t: 'The AI Master Playbook', d: 'Upload it to Claude, ChatGPT or Gemini and ask it for your next step.', tag: 'AI file' },
  { k: 'Bonus 05', t: '7-Day Launch Checklist', d: 'One page. Do these in order and your first funnel is live.', tag: 'PDF' },
  { k: 'Bonus 06', t: 'Private WhatsApp channel', d: 'Course updates and reminders. Broadcast only.', tag: 'Channel' },
  ...COURSE.bonuses.map((b, i) => ({ k: `Bonus ${String(7 + i).padStart(2, '0')}`, t: b.t, d: b.d, tag: 'Extra' })),
]

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

function Gifts() {
  const [ref, on] = useInView<HTMLUListElement>()
  return (
    <ul ref={ref} className={`ln-gifts${on ? ' is-in' : ''}`}>
      {GIFTS.map((g, i) => (
        <li key={g.t} className={'locked' in g && g.locked ? 'is-locked' : ''} style={{ ['--i' as string]: i }}>
          <small>{g.k}<em>{g.tag}</em></small>
          <h3>{g.t}</h3>
          <p>{g.d}</p>
          <span className="ln-free">Free with your seat</span>
        </li>
      ))}
    </ul>
  )
}

const STEPS = [
  ['Share your details', 'Name, email and WhatsApp number, so we can reach you.'],
  ['Pay on the secure checkout', 'You go straight to checkout. UPI works.'],
  ['Get your payment email and WhatsApp invite', 'You get the confirmation by email and the invite on WhatsApp.'],
  COURSE.isOpen ? ['Start learning', 'Watch the lessons at your own pace.'] : [`The course opens at ${COURSE.opensAt} students`, 'We message you the moment it opens. Then watch at your own pace.'],
]
const FAQ = [
  ['When does the course start?', COURSE.isOpen ? 'It is open now. You get access as soon as you join.' : `As soon as ${COURSE.opensAt} students have joined and paid. We tell you by email and on the WhatsApp channel the moment it opens.`],
  ['Why is it ' + inr(COURSE.offerPrice) + ' now and ' + inr(COURSE.fullPrice) + ' later?', `It is our January offer. It runs until ${COURSE.offerEndsText}, and after that the price is ${inr(COURSE.fullPrice)}.`],
  ['Which AI tools does the playbook work with?', 'Claude, ChatGPT and Gemini. You upload one document and tell the AI where you are stuck.'],
  ['How do I pay?', 'After you share your details you go straight to a secure checkout page. UPI works.'],
  ['Will I get the same results as you?', 'I cannot promise that. The 34 leads in a single day and the ₹16 lakh I closed are my own results. Your results depend on your work, your market and how consistently you use the systems.'],
]

function CourseVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const marks = useRef<Record<number, boolean>>({})
  const play = () => { setStarted(true); track('course_video_play'); ref.current?.play().catch(() => { /* needs a tap */ }) }
  const onTime = () => {
    const v = ref.current; if (!v || !v.duration) return
    const pct = (v.currentTime / v.duration) * 100
    for (const m of [25, 50, 75, 95]) if (pct >= m && !marks.current[m]) { marks.current[m] = true; track('course_video_' + m) }
  }
  return (
    <div className="ln-vid">
      <video ref={ref} src={COURSE.videoSrc} poster={COURSE.poster} controls={started} playsInline preload="none" onTimeUpdate={onTime} onPlay={() => setStarted(true)} aria-label="Watch the 40-second breakdown" />
      {!started && (
        <button type="button" className="ln-vid__play" onClick={play} aria-label="Play the 40-second breakdown">
          <span aria-hidden><i /></span><b>Watch the 40-second breakdown</b>
        </button>
      )}
    </div>
  )
}

export default function Learn() {
  const cd = useCountdown()
  const price = cd.open ? COURSE.offerPrice : COURSE.fullPrice
  const [look] = useState(() => season())
  const festive = cd.open || new URLSearchParams(location.search).has('season')
  const [modal, setModal] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const engaged = useRef(false)
  engaged.current = Boolean(modal)
  const [stick, setStick] = useState(false)
  const heroCta = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = heroCta.current
    if (!el || typeof IntersectionObserver === 'undefined') { setStick(true); return }
    const io = new IntersectionObserver(([e]) => setStick(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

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
  const Cta = ({ where, label }: { where: string; label?: string }) => (
    <button type="button" className="ln-btn ln-btn--lime ln-btn--lg ln-btn--sway" onClick={() => reserve(where)}>{label ?? `Reserve your seat for ${inr(price)}`}</button>
  )

  return (
    <main className="ln" data-season={festive ? look.key : undefined}>
      <SEO title="Get Consistent Client Inquiries: The 3-System Blueprint | CreatedByMohit" description={`How I got 34 leads in a single day and closed ₹16 lakh. ${cd.open ? `Join for ${inr(COURSE.offerPrice)} until ${COURSE.offerEndsText}.` : 'Three funnels, step by step.'}`} canonical="/learn" image="https://createdbymohit.com/learn/og.jpg" />

      <div className="ln-bar" role="region" aria-label="Current offer">
        <span className="ln-brand">createdby<b>mohit</b></span>
        {cd.open ? (
          <>
            <p className="ln-offer"><b>{look.name}.</b> {inr(COURSE.offerPrice)} until {COURSE.offerEndsText}, then {inr(COURSE.fullPrice)}.</p>
            <p className="ln-count" aria-label="Time left">{two(cd.d)}<small>d</small> {two(cd.h)}<small>h</small> {two(cd.m)}<small>m</small> {two(cd.s)}<small>s</small></p>
          </>
        ) : <p className="ln-offer">Join today for <b>{inr(COURSE.fullPrice)}</b>.</p>}
      </div>

      <section className="ln-hero" aria-labelledby="ln-h">
        {festive && <Scene kind={look.key} />}
        <div className="cw ln-hero__in">
          <div className="ln-hero__copy">
            <p className="ln-aud">For freelancers, agencies and creators</p>
            <h1 id="ln-h">34 leads in a single day. <span>₹16 lakh closed.</span></h1>
            <p className="ln-lead">The system behind 34 leads in a single day and ₹16 lakh closed. Three funnels, plus <b>6 free bonuses</b>. Taught to <b>500+ students</b>.</p>
            {COURSE.seatsLeft !== null && <p className="ln-seats"><b>Only {COURSE.seatsLeft} of {COURSE.seatsTotal}</b> seats left</p>}
            <div className="ln-price">{cd.open && <s>{inr(COURSE.fullPrice)}</s>}<b>{inr(price)}</b>{cd.open && <span>{look.price}</span>}</div>
            <div className="ln-cta" ref={heroCta}>
              <Cta where="hero" />
              <p className="ln-mini">Private WhatsApp channel <i aria-hidden>·</i> No monthly fees <i aria-hidden>·</i> Lifetime access</p>
            </div>
          </div>
          {COURSE.videoSrc && <div className="ln-hero__media"><CourseVideo /><p className="ln-note"><b>34 leads in 1 day</b> <i aria-hidden>→</i> <em>₹16 lakh closed</em></p></div>}
        </div>
      </section>

      <section className="ln-cred" aria-label="Background">
        <div className="cw">
          <ul>
            {CRED.map(c => <li key={c.l}><b>{c.v}</b><span>{c.l}</span></li>)}
          </ul>
          {(COURSE.community || COURSE.rating) && <p className="ln-community">{COURSE.community && <><b>{COURSE.community}</b> people follow my work across Instagram, LinkedIn and YouTube.</>} {COURSE.rating && <><b>{COURSE.rating.toFixed(1)} ★</b> average rating.</>}</p>}
          <p>I have worked with India’s biggest content agency and Asia’s top PR agency, and with clients in the USA, Australia, Dubai and the UK.</p>
        </div>
      </section>

      <div className="ln-marq" aria-label="Brands we have built for"><ul>{[...CLIENTS_ALL, ...CLIENTS_ALL].map((n, i) => <li key={n + i} aria-hidden={i >= CLIENTS_ALL.length ? true : undefined}>{n}</li>)}</ul></div>

      {PROOF.length > 0 && (
        <section className="ln-sec" aria-labelledby="ln-tm-h">
          <div className="cw">
            <h2 id="ln-tm-h" className="ln-h2">What students and clients say</h2>
            <ul className="ln-gifts is-in">{PROOF.map(t => <li key={t.id}><p>“{t.quote}”</p><small>{t.name}{t.role ? `, ${t.role}` : ''}{t.company ? `, ${t.company}` : ''}</small></li>)}</ul>
          </div>
        </section>
      )}

      <section className="ln-sec ln-sec--dark ln-fun" aria-labelledby="ln-sys-h">
        <div className="cw">
          <p className="ln-eyebrow">The system</p>
          <h2 id="ln-sys-h" className="ln-h2">Three funnels. One steady stream of clients.</h2>
          <ul className="ln-cards">
            {SYSTEMS.map(s => <li key={s.t}><i className="ln-ico">{s.icon}</i><h3>{s.t}</h3><small>{s.k}</small><p>{s.d}</p><p className="ln-lock" aria-label="Unlocks after you join"><span aria-hidden>🔒</span> <i>The full method, step by step, unlocks when you join</i></p></li>)}
          </ul>
          <p className="ln-fine">These are results from my own business. Yours will depend on your work and your market.</p>
          {COURSE.proofImages.length > 0 && <div className="ln-proof">{COURSE.proofImages.map(p => <img key={p.src} src={p.src} alt={p.alt} loading="lazy" />)}</div>}
          <div className="ln-center"><Cta where="systems" /></div>
        </div>
      </section>

      {cd.open && <section className="ln-sec ln-sec--dark ln-vsec" aria-labelledby="ln-vs-h">
        <div className="cw">
          <h2 id="ln-vs-h" className="ln-h2">{inr(COURSE.offerPrice)} is about one burger meal.</h2>
          <div className="ln-vs">
            <div className="ln-vs__a"><em>Spend it on</em><span aria-hidden>🍔</span><b>{inr(COURSE.offerPrice)}</b><p>One burger meal. Gone in ten minutes.</p></div>
            <i aria-hidden>or</i>
            <div className="ln-vs__b"><em>Or unlock</em><span aria-hidden>🔓</span><b>{inr(COURSE.offerPrice)}</b><p>The three funnels behind 34 leads in a single day and ₹16 lakh closed.</p></div>
          </div>
          <div className="ln-center"><Cta where="vs" /></div>
        </div>
      </section>}

      <section className="ln-sec" aria-labelledby="ln-for-h">
        <div className="cw ln-two">
          <div>
            <h2 id="ln-for-h" className="ln-h2">Who this is for</h2>
            <ul className="ln-list ln-list--yes">{FOR.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h3 className="ln-h3">Who it is not for</h3>
            <ul className="ln-list ln-list--no">{NOT.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="ln-sec" aria-labelledby="ln-me-h">
        <div className="cw ln-me">
          <img src="/team/mohit.webp" alt="Mohit Pareek" width={560} height={560} loading="lazy" />
          <div>
            <h2 id="ln-me-h" className="ln-h2">Hi, I am Mohit.</h2>
            <p>I made <b>₹16 lakh</b> from leads that came through the system I built, including 34 leads in a single day. I have taught 500+ students, worked with 50+ clients across India, the USA, Australia, Dubai and the UK, and with India’s biggest content agency and Asia’s top PR agency. This course is that system, step by step.</p>
          </div>
        </div>
      </section>

      <section className="ln-sec" aria-labelledby="ln-gift-h">
        <div className="cw">
          <h2 id="ln-gift-h" className="ln-h2">Everything that comes with it</h2>
          <p className="ln-lead">Besides the three systems, this is what you also get when you join.</p>
          <Gifts />
        </div>
      </section>

      <section className="ln-sec ln-sec--alt" aria-labelledby="ln-offer-h">
        <div className="cw">
          <div className="ln-offer-box">
            <div>
              <h2 id="ln-offer-h" className="ln-h2">What you get for {inr(price)}</h2>
              <ul className="ln-list ln-list--yes">{INCLUDED.map(x => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="ln-offer-box__buy">
              <p className="ln-was">{cd.open ? <>{look.price}, <s>{inr(COURSE.fullPrice)}</s></> : 'One payment'}</p>
              <p className="ln-now">{inr(price)}</p>
              <Cta where="offer" label="Reserve your seat" />
              <p className="ln-fine">Secure checkout. UPI works.</p>
            </div>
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
            {FAQ.filter(([q]) => cd.open || !q.startsWith('Why is it')).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      {!COURSE.isOpen && (
        <section className="ln-open" aria-labelledby="ln-open-h">
          <div className="cw">
            <h2 id="ln-open-h">The course opens when {COURSE.opensAt} students have joined.</h2>
            <p>Your payment reserves your seat. The moment student number {COURSE.opensAt} joins, we open the full course and message everyone by email and on the WhatsApp channel.</p>
            {COURSE.paidSoFar !== null && <div className="ln-open__bar"><i style={{ width: `${Math.min(100, (COURSE.paidSoFar / COURSE.opensAt) * 100)}%` }} /><b>{COURSE.paidSoFar} of {COURSE.opensAt} have joined</b></div>}
          </div>
        </section>
      )}

      <section className="ln-final" aria-labelledby="ln-end-h">
        {festive && <Scene kind={look.key} quiet />}
        <div className="cw">
          <h2 id="ln-end-h">{look.closing}</h2>
          <p>{cd.open ? `${inr(COURSE.offerPrice)} until ${COURSE.offerEndsText}. After that it is ${inr(COURSE.fullPrice)}.` : `One payment of ${inr(price)}. Lifetime access.`}</p>
          <Cta where="final" label="Reserve your seat" />
        </div>
      </section>

      <div className={`ln-sticky${stick ? ' is-on' : ''}`}><div><b>{inr(price)}</b><small>{cd.open ? look.price : 'one payment'}</small></div><button type="button" className="ln-btn ln-btn--lime" onClick={() => reserve('sticky')}>Reserve seat</button></div>

      {modal && <ReserveModal where={modal} price={price} onClose={() => setModal(null)} />}
      {sheet && !modal && cd.open && <ReminderSheet price={COURSE.offerPrice} onClose={() => setSheet(false)} />}
      <footer className="ln-foot">
        <div className="cw">
          <p>© {new Date().getFullYear()} CreatedByMohit</p>
          <p><Link to="/privacy">Privacy</Link> <Link to="/terms">Terms</Link></p>
        </div>
      </footer>
    </main>
  )
}
