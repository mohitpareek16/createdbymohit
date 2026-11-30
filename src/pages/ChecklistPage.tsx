import { useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'

const TITLE = 'Free checklist: Where do your hours go?'
const DESC = 'Five places to check for lost time, before you hire or buy new software.'

const PLACES = [
  {
    t: 'Re-typing the same data',
    looks: 'An order, lead or invoice is read from one screen and typed into another: the sheet, the CRM, the accounts tool.',
    check: 'For one week, every time someone copies data between two tools, they make a tally mark.',
    worth: 'More than 20 copies a day, or the same mistakes keep showing up in the second tool.',
    first: 'Connect the two tools you already pay for before you buy a third.',
  },
  {
    t: 'Chasing people',
    looks: 'Reminders for payments, replies, approvals and appointments, sent one by one from someone’s phone.',
    check: 'Count the follow-up messages your team sends by hand in a week, and how many get no reply.',
    worth: 'The same reminder goes out more than ten times a week, or money and bookings slip because nobody chased.',
    first: 'Turn the message you keep retyping into a template that sends itself on a set day.',
  },
  {
    t: 'Looking for things',
    looks: '“Which file is the latest?” “Where did we put that client’s brief?” Three versions of one sheet.',
    check: 'Ask each person to note the minutes they spend searching for a file, a number or a message.',
    worth: 'Ten minutes or more a person a day, or decisions made on an old version.',
    first: 'One home for each kind of information, and remove the copies everyone used to keep.',
  },
  {
    t: 'Waiting on one person',
    looks: 'Approvals, prices, decisions and passwords that only the founder or one manager can give.',
    check: 'List every task that stopped this week because it needed one specific person.',
    worth: 'Work waits more than a day, or that person cannot take a week off.',
    first: 'Write the rule they use to decide, then let the team, or a system, apply it.',
  },
  {
    t: 'Reports built by hand',
    looks: 'Every Monday someone pulls numbers from four places into one sheet so the team can see how last week went.',
    check: 'Time how long the weekly or monthly report takes to put together, start to finish.',
    worth: 'More than two hours a week, or the numbers arrive too late to change anything.',
    first: 'A dashboard that reads the tools directly, so the report is already there on Monday.',
  },
]

export default function ChecklistPage() {
  const [mins, setMins] = useState<number[]>(PLACES.map(() => 0))
  const [people, setPeople] = useState(3)
  const total = Math.round((mins.reduce((a, b) => a + b, 0) * people * 22) / 60)

  return (
    <main>
      <SEO title={`${TITLE} | CreatedByMohit`} description={DESC} canonical="/checklist" image="https://createdbymohit.com/og/checklist.png" />
      <Nav />
      <section className="proof page-hero" aria-labelledby="cl-head">
        <div className="container page-hero__grid">
          <div>
            <h1 id="cl-head">Where do your hours go?</h1>
            <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>{DESC}</p>
          </div>
          <div style={{ alignSelf: 'end', display: 'grid', gap: 'var(--space-md)' }}>
            <p className="muted">Run it for one week. No software, no consultant: a tally on paper or a shared note is enough. Then add up the hours below.</p>
            <div className="hero__actions">
              <a href="#tally" className="btn">Add up my hours</a>
              <button type="button" className="btn btn--quiet" onClick={() => window.print()}>Print the checklist</button>
            </div>
          </div>
        </div>
      </section>

      <section className="q" aria-labelledby="places-head">
        <div className="container">
          <h2 id="places-head" style={{ marginBottom: 'var(--space-2xl)' }}>Five places to check</h2>
          <ol className="checklist">
            {PLACES.map(p => (
              <li key={p.t}>
                <h3>{p.t}</h3>
                <dl>
                  <div><dt>What it looks like</dt><dd>{p.looks}</dd></div>
                  <div><dt>Check this week</dt><dd>{p.check}</dd></div>
                  <div><dt>Worth fixing when</dt><dd>{p.worth}</dd></div>
                  <div><dt>Try this first</dt><dd>{p.first}</dd></div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="q q--band" id="tally" aria-labelledby="tally-head">
        <div className="container contact">
          <div>
            <h2 id="tally-head">Add up the week</h2>
            <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>Minutes a day each person loses to each place, then how many people. An estimate, not a measurement.</p>
          </div>
          <div className="form">
            {PLACES.map((p, i) => (
              <label key={p.t} className="field field--inline">
                <span>{p.t}</span>
                <input type="number" min={0} max={480} step={5} inputMode="numeric" value={mins[i] || ''} placeholder="0"
                  onChange={e => setMins(m => m.map((v, j) => (j === i ? Math.max(0, Number(e.target.value) || 0) : v)))} />
              </label>
            ))}
            <label className="field field--inline">
              <span>People doing this work</span>
              <input type="number" min={1} max={500} inputMode="numeric" value={people} onChange={e => setPeople(Math.max(1, Number(e.target.value) || 1))} />
            </label>
            <div className="tally-total" aria-live="polite">
              <p className="small">Over a month of 22 working days</p>
              <p className="tally-total__num">{total} hours</p>
              <p className="muted">That is the time a fix could give back. The cheapest fix is often not new software.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
              <Link to="/booking" className="btn btn--primary">Talk it through in 30 minutes</Link>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
