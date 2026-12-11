import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { EMAIL, whatsappLink } from '../data/studio'
import { RE_COMPARE, RE_STEPS, RE_MARKETS, RE_PROCESS, RE_PACKS, RE_SUPPORT } from '../data/realestate'
import '../realestate.css'

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`re-rev${on ? ' is-in' : ''} ${className}`}>{children}</div>
}

function Contact({ id }: { id?: string }) {
  return (
    <div className="re-contact" id={id}>
      <a className="re-cbtn re-cbtn--wa" href={whatsappLink('Hi, I run a real estate business and I would like to see which AI helpers fit us.')} target="_blank" rel="noopener noreferrer"><span>WhatsApp</span><small>Chat with us now</small></a>
      <a className="re-cbtn" href={`mailto:${EMAIL}?subject=${encodeURIComponent('AI helpers for our real estate company')}`}><span>Email</span><small>{EMAIL}</small></a>
      <Link className="re-cbtn re-cbtn--book" to="/booking"><span>Book a call</span><small>Free, 30 minutes</small></Link>
    </div>
  )
}

const FEED = [
  ['11:42 pm', 'New enquiry', 'Portal lead: 2 BHK, budget and area given'],
  ['11:42 pm', 'Reply sent', 'Buyer gets details and two matching listings'],
  ['Next day', 'Visit booked', 'Viewing set, reminder and location sent'],
  ['Morning', 'Summary to owner', '9 leads, 3 visits, 1 deal moving'],
]

export default function RealEstate() {
  const [tab, setTab] = useState(0)
  const [pos, setPos] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPos(FEED.length - 1); return }
    const t = window.setTimeout(() => setPos(p => (p + 1) % FEED.length), 1800)
    return () => window.clearTimeout(t)
  }, [pos])
  const total = RE_STEPS.reduce((n, s) => n + s.items.length, 0)
  const cat = RE_STEPS[tab]
  return (
    <main className="re">
      <SEO title="AI helpers for real estate agents and brokers | CreatedByMohit" description="Every enquiry gets a quick reply and a follow-up. AI helpers built around how your real estate company already works, for India, Dubai, the USA and the UK." canonical="/real-estate" />
      <Nav />

      <section className="re-hero" aria-labelledby="re-h">
        <div className="re-glow" aria-hidden />
        <div className="cw re-hero__grid">
          <div>
            <p className="re-eyebrow">For real estate agents, brokers and agencies</p>
            <h1 id="re-h">Every enquiry answered. Every lead followed up.</h1>
            <p className="re-lead">Your agents spend their time meeting buyers and closing. We add AI to the way your company already works, from the first enquiry to after the deal.</p>
            <Contact />
            <p className="re-backed">Backed by <b>Kontent Media Private Limited</b> and <b>Founders of UAE</b>. Working in India, UAE, USA and UK.</p>
          </div>
          <div className="re-feed" aria-label="Example: one enquiry, from first message to the owner’s morning summary">
            <span className="re-feed__cap">Example, one enquiry</span>
            <ol style={{ ['--p' as string]: pos }}>
              {FEED.map((f, i) => (
                <li key={f[1]} className={i === pos ? 'is-now' : i < pos ? 'is-done' : ''}>
                  <span className="re-feed__t">{f[0]}</span>
                  <b>{f[1]}</b>
                  <span>{f[2]}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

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
          <div className="re-two">
            <Reveal className="re-card">
              <p className="re-eyebrow">Why speed matters</p>
              <p className="re-big">About 4x</p>
              <p>In a 2026 analysis of 10,000 US home enquiries by Pinova on its own platform, leads contacted within five minutes were reached about four times as often as those first contacted after 30 minutes.</p>
            </Reveal>
            <Reveal className="re-card re-card--acc">
              <p className="re-eyebrow">Try it with your own numbers</p>
              <p className="re-math"><span>200</span> enquiries a month<br />closing <span>2</span> in 100 = <span>4</span> deals<br />closing <span>2.5</span> in 100 = <span>5</span> deals</p>
              <p>The gain is one extra commission each month. This is an illustration, not a guarantee, so we measure your real numbers before and after.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="re-sec re-sec--alt" aria-labelledby="re-help-h">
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
          <div className="re-mk">
            {RE_MARKETS.map(m => (
              <Reveal key={m.m} className="re-card">
                <h3>{m.m}</h3>
                <p className="re-k">What we add</p><p>{m.add}</p>
                <p className="re-k">Rules we build around</p><p>{m.rules}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="re-sec re-sec--alt" aria-labelledby="re-pr-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">How we work with your company</p>
            <h2 id="re-pr-h" className="re-h2">We learn how you work first, then build in small steps.</h2>
            <p className="re-sub">Your team is never overwhelmed.</p>
          </Reveal>
          <ol className="re-steps">
            {RE_PROCESS.map(([t, d], i) => (
              <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="re-sec" aria-labelledby="re-pk-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">Where to start</p>
            <h2 id="re-pk-h" className="re-h2">Three ways in.</h2>
          </Reveal>
          <div className="re-packs">
            {RE_PACKS.map((p, i) => (
              <Reveal key={p.n} className={`re-card re-pack${i === 1 ? ' re-card--acc' : ''}`}>
                <h3>{p.n}</h3>
                <p>{p.h}</p>
                <p className="re-k">Good for</p><p>{p.g}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="re-sec re-sec--alt" aria-labelledby="re-sp-h">
        <div className="cw re-two re-two--top">
          <Reveal>
            <p className="re-eyebrow">After launch</p>
            <h2 id="re-sp-h" className="re-h2">We stay with you after launch.</h2>
            <p className="re-sub">You get one named tech person who knows your setup, so you never have to explain it twice.</p>
            <p className="re-people"><b>People stay in charge.</b> AI prepares and reminds, while your team approves prices, contracts and important messages.</p>
          </Reveal>
          <Reveal>
            <ul className="re-list">
              {RE_SUPPORT.map(s => <li key={s}>{s}</li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="re-sec re-final" aria-labelledby="re-end-h">
        <div className="cw">
          <Reveal>
            <p className="re-eyebrow">Next step</p>
            <h2 id="re-end-h" className="re-h2">Tell us how an enquiry moves through your company today.</h2>
            <p className="re-sub">We will show you the first three helpers worth building. Working in India, UAE, USA and UK.</p>
          </Reveal>
          <Contact id="contact" />
        </div>
      </section>
      <Footer />
    </main>
  )
}
