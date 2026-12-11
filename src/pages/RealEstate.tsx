import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useMotionValueEvent, type MotionValue } from 'framer-motion'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { EMAIL, whatsappLink } from '../data/studio'
import { RE_COMPARE, RE_STEPS, RE_MARKETS, RE_PROCESS, RE_PACKS, RE_SUPPORT, RE_CHECKS } from '../data/realestate'
import '../realestate.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || reduced()) { setOn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`re-rev${on ? ' is-in' : ''} ${className}`}>{children}</div>
}

function Contact({ id }: { id?: string }) {
  return (
    <div className="re-contact" id={id}>
      <a className="re-cbtn re-cbtn--main" href={whatsappLink('Hi, I run a real estate business and I would like to see which AI helpers fit us.')} target="_blank" rel="noopener noreferrer"><span>WhatsApp</span><small>Chat with us now</small></a>
      <a className="re-cbtn" href={`mailto:${EMAIL}?subject=${encodeURIComponent('AI helpers for our real estate company')}`}><span>Email</span><small>{EMAIL}</small></a>
      <Link className="re-cbtn" to="/booking"><span>Book a call</span><small>Free, 30 minutes</small></Link>
    </div>
  )
}

function Word({ w, p, a, b }: { w: string; p: MotionValue<number>; a: number; b: number }) {
  const o = useTransform(p, [a, b], [0.14, 1])
  return <motion.span style={{ opacity: o }}>{w} </motion.span>
}

function Statement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className="re-state" aria-label={text}>
      {words.map((w, i) => <Word key={i} w={w} p={scrollYProgress} a={i / words.length} b={Math.min(1, (i + 1.6) / words.length)} />)}
    </p>
  )
}

const LEADS = [
  ['Portal', '2 BHK, budget 80 lakh', 'Replied in 38 s', 'ok'],
  ['WhatsApp', '3 BHK rent, needs this week', 'Visit booked', 'ok'],
  ['Call', 'Missed call after hours', 'Callback set', 'mid'],
  ['Website chat', 'Villa, budget 2 crore', 'Qualified', 'ok'],
  ['Ad', 'Plot enquiry', 'New', 'new'],
]
const COLS = [['New', 12], ['Replied', 9], ['Visit', 5], ['Deal', 2]] as const
const BARS = [38, 52, 44, 66, 58, 80, 72]

function DashLeads() {
  return (
    <div className="db db--leads">
      <div className="db__top"><b>Leads</b><span>Today · 24</span></div>
      <ul className="db__rows">
        {LEADS.map(l => (
          <li key={l[1]}>
            <i aria-hidden>{l[0][0]}</i>
            <div><b>{l[1]}</b><span>{l[0]}</span></div>
            <em className={`st st--${l[3]}`}>{l[2]}</em>
          </li>
        ))}
      </ul>
    </div>
  )
}
function DashPipeline() {
  return (
    <div className="db db--pipe">
      <div className="db__top"><b>Deal pipeline</b><span>This month</span></div>
      <div className="db__cols">
        {COLS.map(([n, c], i) => (
          <div key={n}>
            <p><span>{n}</span><b>{c}</b></p>
            {Array.from({ length: Math.min(3, 4 - i) }).map((_, k) => <div className="db__card" key={k}><u style={{ width: `${70 - k * 14}%` }} /><u style={{ width: `${46 + k * 8}%` }} /></div>)}
          </div>
        ))}
      </div>
      <div className="db__line" aria-hidden>
        <svg viewBox="0 0 300 60" preserveAspectRatio="none"><path d="M0 44 C40 40 60 20 100 26 S170 48 210 22 S270 10 300 8" /></svg>
        <span>First reply time, getting faster</span>
      </div>
    </div>
  )
}
function DashOwner() {
  return (
    <div className="db db--own">
      <div className="db__top"><b>Owner summary</b><span>Every morning</span></div>
      <div className="db__kpi">
        {[['24', 'Leads'], ['6', 'Visits'], ['2', 'Deals'], ['0:42', 'Avg reply']].map(k => <div key={k[1]}><em>{k[0]}</em><span>{k[1]}</span></div>)}
      </div>
      <div className="db__bars" aria-hidden>{BARS.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 70}ms` }} />)}</div>
      <p className="db__note"><i aria-hidden />No slow replies since yesterday</p>
    </div>
  )
}

const STAGES = [
  { t: 'An enquiry arrives', d: 'From a portal, an ad, your website, a call or WhatsApp. All of them land in one list.', k: 'Enquiry Collector' },
  { t: 'A reply goes out in a minute', d: 'The buyer hears from you first, with budget, area and timing asked in plain words.', k: 'Instant Reply, Buyer Checker' },
  { t: 'The visit is booked', d: 'A viewing is set, the location is sent and a reminder follows. Fewer no-shows.', k: 'Visit Booker' },
  { t: 'Every agent knows today’s next step', d: 'Whom to call, which lead is waiting, what to send. Nothing relies on memory.', k: 'Follow-up Helper, Agent Reminder' },
  { t: 'The owner sees it all at a glance', d: 'One summary each morning: leads, visits, deals and pending work.', k: 'Daily Summary' },
]

function PhoneStory() {
  const ref = useRef<HTMLElement>(null)
  const [st, setSt] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', v => setSt(Math.min(STAGES.length - 1, Math.floor(v * STAGES.length))))
  const rot = useTransform(scrollYProgress, [0, 1], [-4, 4])
  return (
    <section ref={ref} className="re-story" aria-labelledby="re-story-h">
      <div className="re-story__pin">
        <div className="cw re-story__grid">
          <div className="re-story__txt">
            <p className="re-eyebrow">One enquiry, start to finish</p>
            <h2 id="re-story-h" className="re-h2">Scroll to follow a lead.</h2>
            <ol className="re-story__list">
              {STAGES.map((s, i) => (
                <li key={s.t} className={i === st ? 'is-now' : i < st ? 'is-done' : ''}>
                  <span aria-hidden>{i + 1}</span>
                  <div><h3>{s.t}</h3><p>{s.d}</p><small>{s.k}</small></div>
                </li>
              ))}
            </ol>
          </div>
          <motion.div className="re-phone" style={{ rotate: rot }} aria-label="Example of a lead handled by AI helpers">
            <div className="re-phone__notch" aria-hidden />
            <div className="re-phone__screen">
              <div className="re-phone__bar"><i aria-hidden />{['New enquiry', 'Chat in progress', 'Visit booked', 'Today for you', 'Daily summary'][st]}</div>
              <div className="re-chat" key={st}>
                {st === 0 && (<>
                  <p className="b b--in">Hi, is the 2 BHK still available? Budget around 80 lakh.</p>
                  <p className="re-chat__tag">11:42 pm · from a property portal</p>
                  <div className="re-chat__card"><b>Added to your list</b><span>Source, budget and message saved</span></div>
                </>)}
                {st === 1 && (<>
                  <p className="b b--in">Hi, is the 2 BHK still available? Budget around 80 lakh.</p>
                  <p className="b b--out">Yes, it is. Which area do you prefer, and when would you like to move? Here are two close matches.</p>
                  <div className="re-chat__row"><span>2 BHK · Match 1</span><span>2 BHK · Match 2</span></div>
                  <p className="re-chat__tag">Replied in 38 seconds</p>
                </>)}
                {st === 2 && (<>
                  <p className="b b--in">Saturday 11 am works.</p>
                  <p className="b b--out">Booked. I have sent the location and I will remind you on Friday evening.</p>
                  <div className="re-chat__card"><b>Saturday, 11:00 am</b><span>Viewing set · reminder queued</span></div>
                </>)}
                {st === 3 && (<>
                  <div className="re-chat__card"><b>Call today</b><span>3 buyers waiting for a reply</span></div>
                  <div className="re-chat__card"><b>Follow up</b><span>2 viewings since yesterday</span></div>
                  <div className="re-chat__card"><b>Send</b><span>Listing details to 1 buyer</span></div>
                </>)}
                {st === 4 && (<>
                  <div className="re-chat__stats"><div><em>9</em>leads</div><div><em>3</em>visits</div><div><em>1</em>deal moving</div></div>
                  <div className="re-chat__card"><b>Slow replies</b><span>None since yesterday</span></div>
                  <p className="re-chat__tag">Example figures</p>
                </>)}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Markets() {
  const [i, setI] = useState(0)
  const m = RE_MARKETS[i]
  return (
    <div className="re-mkt">
      <div className="re-mkt__nav" role="tablist" aria-label="Markets">
        {RE_MARKETS.map((x, k) => (
          <button key={x.m} role="tab" aria-selected={i === k} onClick={() => setI(k)}>
            <b>{x.m}</b><span>{x.add.split(',')[0]}</span>
          </button>
        ))}
      </div>
      <div className="re-mkt__frame" key={m.m}>
        <p className="re-k">What we add</p>
        <ul className="re-mkt__chips">{m.add.split(', ').map(c => <li key={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</li>)}</ul>
        <div className="re-ui">
          <div className="re-ui__top"><b>Checks built in · {m.m}</b><span>Example</span></div>
          <ul>
            {RE_CHECKS[m.m].map(([a, b]) => (
              <li key={a}><i aria-hidden /><div><b>{a}</b><span>{b}</span></div></li>
            ))}
          </ul>
        </div>
        <p className="re-mkt__rules"><b>Rules we build around:</b> {m.rules}.</p>
      </div>
    </div>
  )
}

function Flow() {
  const ref = useRef<HTMLOListElement>(null)
  const [act, setAct] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.6', 'end 0.6'] })
  useMotionValueEvent(scrollYProgress, 'change', v => setAct(Math.min(RE_PROCESS.length - 1, Math.max(0, Math.floor(v * RE_PROCESS.length)))))
  return (
    <ol ref={ref} className="re-flow">
      <motion.i className="re-flow__bar" style={{ scaleY: scrollYProgress }} aria-hidden />
      {RE_PROCESS.map(([t, d], k) => (
        <li key={t} className={k === act ? 'is-now' : k < act ? 'is-done' : ''}>
          <span>{String(k + 1).padStart(2, '0')}</span>
          <div><h3>{t}</h3><p>{d}</p></div>
        </li>
      ))}
    </ol>
  )
}

export default function RealEstate() {
  const [tab, setTab] = useState(0)
  const hero = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -90])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -160])
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -60])
  const total = RE_STEPS.reduce((n, s) => n + s.items.length, 0)
  const cat = RE_STEPS[tab]
  return (
    <main className="re">
      <SEO title="AI helpers for real estate agents and brokers | CreatedByMohit" description="Every enquiry gets a quick reply and a follow-up. AI helpers built around how your real estate company already works, for India, Dubai, the USA and the UK." canonical="/real-estate" />
      <Nav />

      <section ref={hero} className="re-hero" aria-labelledby="re-h">
        <div className="re-floor" aria-hidden />
        <div className="re-stars" aria-hidden />
        <div className="cw re-hero__in">
          <ul className="re-chips" aria-label="Channels we connect">
            {['WhatsApp', 'Calls', 'Portals', 'Ads', 'Website', 'Email'].map(c => <li key={c}>{c}</li>)}
          </ul>
          <p className="re-eyebrow">For real estate agents, brokers and agencies</p>
          <h1 id="re-h">Every enquiry answered. Every lead followed up.</h1>
          <p className="re-lead">Your agents spend their time meeting buyers and closing. We add AI to the way your company already works, from the first enquiry to after the deal.</p>
          <Contact />
          <p className="re-backed">Backed by <b>Kontent Media Private Limited</b> and <b>Founders of UAE</b> · India, UAE, USA and UK</p>
        </div>
        <div className="re-dash" role="img" aria-label="Sample dashboards: leads inbox, deal pipeline and owner summary, shown with sample data">
          <motion.div className="re-dash__a" style={{ y: y1 }}><DashLeads /></motion.div>
          <motion.div className="re-dash__b" style={{ y: y2 }}><DashPipeline /></motion.div>
          <motion.div className="re-dash__c" style={{ y: y3 }}><DashOwner /></motion.div>
        </div>
        <p className="re-dash__cap">Your dashboards, as you will see them. Sample data.</p>
      </section>

      <section className="re-sec re-about" aria-label="About our approach">
        <div className="cw">
          <p className="re-eyebrow">What we do</p>
          <Statement text="We add AI to the way your company already works. Your agents meet buyers and close deals. The helpers answer, remind, draft and report. People stay in charge of every price, contract and important message." />
        </div>
      </section>

      <PhoneStory />

      <section className="re-sec" aria-labelledby="re-gain-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">What you gain</p>
            <h2 id="re-gain-h" className="re-h2">Agents on visits. Replies still on time.</h2>
          </Reveal>
          <Reveal className="re-cmp">
            <div className="re-cmp__head"><span>Today</span><span className="is-acc">With AI helpers</span></div>
            {RE_COMPARE.map(r => (
              <div className="re-cmp__row" key={r[0]}><p>{r[0]}</p><p className="is-acc">{r[1]}</p></div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="re-sec re-statsec" aria-label="Why speed matters">
        <div className="cw">
          <Reveal className="re-panel">
            <p className="re-eyebrow">Why speed matters</p>
            <p className="re-panel__t">Leads contacted within five minutes were reached about four times as often as those first contacted after 30 minutes.</p>
            <p className="re-giant" aria-label="About 4x">4x</p>
            <span className="re-tag re-tag--a">Within 5 minutes</span>
            <span className="re-tag re-tag--b">After 30 minutes</span>
            <span className="re-tag re-tag--c">10,000 US home enquiries</span>
            <p className="re-panel__src">A 2026 analysis by Pinova on its own platform.</p>
          </Reveal>
          <Reveal className="re-ex">
            <p className="re-eyebrow">Try it with your own numbers</p>
            <div className="re-ex__row">
              <div><em>200</em><span>enquiries a month</span></div>
              <div><em>4</em><span>deals at 2 in 100</span></div>
              <div className="is-acc"><em>5</em><span>deals at 2.5 in 100</span></div>
            </div>
            <p>The gain is one extra commission each month. This is an illustration, not a guarantee, so we measure your real numbers before and after.</p>
          </Reveal>
        </div>
      </section>

      <section className="re-sec" aria-labelledby="re-help-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">AI helpers for every step</p>
            <h2 id="re-help-h" className="re-h2">{total} helpers. You pick only the ones you need.</h2>
            <p className="re-sub">We can build others around the way you work.</p>
          </Reveal>
          <div className="re-tabs" role="tablist" aria-label="Steps of a real estate deal">
            {RE_STEPS.map((s, i) => (
              <button key={s.title} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}><i>{i + 1}</i>{s.title}</button>
            ))}
          </div>
          <ul className="re-grid" key={tab}>
            {cat.items.map(([n, d, g]) => (
              <li key={n}>
                <h3>{n}</h3>
                <p>{d}</p>
                <span className="re-gainpill">{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="re-sec" aria-labelledby="re-mk-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">Set up for your market</p>
            <h2 id="re-mk-h" className="re-h2">Each country gets its own channels and safety rules.</h2>
            <p className="re-sub">Please confirm the legal points with your own adviser, as rules change and vary by area.</p>
          </Reveal>
          <Markets />
        </div>
      </section>

      <section className="re-sec" aria-labelledby="re-pr-h">
        <div className="cw re-proc">
          <div className="re-proc__head">
            <Reveal>
              <p className="re-eyebrow">How we work with your company</p>
              <h2 id="re-pr-h" className="re-h2">We learn how you work first, then build in small steps.</h2>
              <p className="re-sub">Your team is never overwhelmed.</p>
            </Reveal>
          </div>
          <Flow />
        </div>
      </section>

      <section className="re-sec" aria-labelledby="re-pk-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">Where to start</p>
            <h2 id="re-pk-h" className="re-h2">Three ways in.</h2>
          </Reveal>
          <Reveal className="re-packs">
            {RE_PACKS.map((p, i) => (
              <div key={p.n} className={`re-pack${i === 1 ? ' is-mid' : ''}`}>
                <h3>{p.n}</h3>
                <p className="re-pack__g">Good for: {p.g}</p>
                <ul>{p.items.map(x => <li key={x}>{x}</li>)}</ul>
                <a href="#contact" className="re-pack__btn">Talk to us</a>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="re-sec" aria-labelledby="re-sp-h">
        <div className="cw re-two">
          <Reveal>
            <p className="re-eyebrow">After launch</p>
            <h2 id="re-sp-h" className="re-h2">We stay with you after launch.</h2>
            <p className="re-sub">You get one named tech person who knows your setup, so you never have to explain it twice.</p>
            <p className="re-people"><b>People stay in charge.</b> AI prepares and reminds, while your team approves prices, contracts and important messages.</p>
          </Reveal>
          <Reveal className="re-status">
            <div className="re-ui">
              <div className="re-ui__top"><b>System status</b><span>Example</span></div>
              <ul>
                {['WhatsApp connected', 'Portal leads syncing', 'Website chat live', 'CRM connected'].map(x => <li key={x}><i aria-hidden /><div><b>{x}</b><span>Checked by us</span></div></li>)}
              </ul>
            </div>
            <ul className="re-sup">
              {RE_SUPPORT.map(x => <li key={x}>{x}</li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="re-final" aria-labelledby="re-end-h">
        <div className="cw">
          <Reveal className="re-final__panel">
            <p className="re-eyebrow">Next step</p>
            <h2 id="re-end-h" className="re-h2 re-h2--c">Tell us how an enquiry moves through your company today.</h2>
            <p className="re-sub re-sub--c">We will show you the first three helpers worth building. Working in India, UAE, USA and UK.</p>
            <Contact id="contact" />
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  )
}
