import { Link } from 'react-router-dom'
import { getAllPosts } from '../../data/blog'
import { FAQ, INCLUDES } from '../../data/home'
import { COURSE } from '../../data/studio'
import { pickChip } from '../../lib/pick'
import { track } from '../../lib/analytics'
import Explainer from '../Explainer'
import Calculator from '../mj/Calculator'
import { Intake } from '../mj/Intake'
import Cord from './Cord'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

const FIXES = [
  { a: 'Enquiries sit in calls, WhatsApp and portals', b: 'One list, and each one gets a reply in minutes', knot: 'pretzel' },
  { a: 'The steps live in the owner’s head', b: 'A system the whole team can run', knot: 'coil' },
  { a: 'Someone rebuilds the same report every week', b: 'One screen that updates itself', knot: 'bow' },
  { a: 'Hours go on re-typing and chasing', b: 'The routine work runs on its own', knot: 'snarl' },
]

function Fixes() {
  return (
    <section className="uf" id="fix" aria-labelledby="fix-h">
      <div className="cw">
        <h2 id="fix-h">What we straighten out</h2>
        <ul className="uf__rows">
          {FIXES.map((f, i) => (
            <li key={f.a}>
              <p className="uf__a"><span className="sr-only">Before: </span>{f.a}</p>
              <Cord knot={f.knot} thick={18} length={4.6} steps={360} flip={i % 2 === 1} caps className="uf__cord" />
              <p className="uf__b"><span className="sr-only">After: </span>{f.b}</p>
            </li>
          ))}
        </ul>
        <p className="uf__re" id="industries">Selling property? <Link to="/real-estate">See the complete system we build for agents and brokers</Link></p>
      </div>
    </section>
  )
}

function View() {
  return (
    <section className="uv" id="view" aria-labelledby="view-h">
      <div className="cw uv__in">
        <div>
          <h2 id="view-h">Your company shouldn’t bend to fit software.</h2>
          <p>Most companies buy a product, then reshape how they work to suit it. We start from the way your business already runs and build the tools around that.</p>
        </div>
        <Explainer title="Watch how we think about it" />
      </div>
    </section>
  )
}

function Course() {
  const early = Date.now() < new Date(COURSE.prelaunchEnds).getTime()
  const go = (placement: string) => () => track('home_course_click', { placement })
  return (
    <section className="uc" id="course" aria-labelledby="course-h">
      <div className="cw uc__in">
        <div>
          <h2 id="course-h">34 leads in a single day. ₹16 lakh closed.</h2>
          <p>Mohit teaches the three funnels behind it, for freelancers, agencies and business owners who want clients to come to them.</p>
          <div className="uc__row">
            <Link to="/learn" className="btn btn--primary" onClick={go('band_cta')}>See the course, {inr(early ? COURSE.prelaunchPrice : COURSE.launchPrice)}</Link>
            {early && <span>{inr(COURSE.launchPrice)} after 25 December</span>}
          </div>
        </div>
        <Link to="/learn" onClick={go('band_image')} aria-label="Open the course page"><img src={COURSE.poster} alt="Mohit Pareek, who teaches the course" width={1600} height={900} loading="lazy" decoding="async" /></Link>
      </div>
    </section>
  )
}

const STEPS = [
  { t: 'You tell us what keeps going wrong', d: 'A free 30-minute call, in plain words.' },
  { t: 'We find the real cause', d: 'We look at how the work moves today.' },
  { t: 'You pick from 2 or 3 options', d: 'Each one has a price and a date.' },
  { t: 'We build it and hand it over', d: 'Tested, explained to your team, and yours.' },
]
const PRICES = [
  { chip: '₹1–3 lakh', t: 'One focused fix', d: 'A website that brings enquiries, a few automations, or one tool for your team.', time: '2 to 3 weeks' },
  { chip: '₹3–10 lakh', t: 'A bigger build', d: 'A larger website or tool, or several fixes that work as one.', time: '4 to 10 weeks' },
  { chip: '₹10 lakh+', t: 'A project in stages', d: 'Several connected pieces. Each one goes live before the next starts.', time: 'Set in your proposal' },
]

function Pricing() {
  return (
    <section className="up" id="pricing" aria-labelledby="price-h">
      <div className="cw">
        <h2 id="price-h">You see the price before we build anything</h2>
        <ul className="up__list">
          {PRICES.map(p => (
            <li key={p.chip}>
              <button type="button" onClick={() => { track('price_pick', { where: 'pricing', budget: p.chip }); pickChip('budget', p.chip) }}>
                <b>{p.chip}</b>
                <span className="up__what"><strong>{p.t}</strong>{p.d}</span>
                <span className="up__time">{p.time}</span>
                <span className="up__go">Start here<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12h16M14 6l6 6-6 6" /></svg></span>
              </button>
            </li>
          ))}
        </ul>
        <div className="up__two" id="how">
          <div>
            <h3>How it goes</h3>
            <ol>{STEPS.map(s => <li key={s.t}><strong>{s.t}</strong><span>{s.d}</span></li>)}</ol>
          </div>
          <div>
            <h3>Always included</h3>
            <ul>{INCLUDES.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Reading() {
  return (
    <section className="ur" id="insights" aria-labelledby="ins-h">
      <div className="cw">
        <div className="ur__head"><h2 id="ins-h">Worth reading first</h2><Link to="/blog" className="btn">All articles</Link></div>
        <ul>
          {getAllPosts().slice(0, 3).map(p => (
            <li key={p.slug}><Link to={`/blog/${p.slug}`}><h3>{p.title}</h3><p>{p.subtitle}</p><span>{p.readTime}</span></Link></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section className="uq" id="faq" aria-labelledby="faq-h">
      <div className="cw uq__in">
        <h2 id="faq-h">Fair questions</h2>
        <div>{FAQ.map((f, i) => <details key={f.q} name="faq" open={i === 0}><summary>{f.q}<i aria-hidden /></summary><p>{f.a}</p></details>)}</div>
      </div>
    </section>
  )
}

export default function Rest() {
  return (
    <>
      <Fixes />
      <View />
      <Calculator />
      <Pricing />
      <Course />
      <Reading />
      <Faq />
      <div className="ugap"><Cord knot="curl" thick={34} length={2.6} from={0} to={1} className="ugap__cord" /></div>
      <Intake />
    </>
  )
}
