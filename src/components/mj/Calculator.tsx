import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CALC_DEFAULTS } from '../../data/home'
import { whatsappLink } from '../../data/studio'
import { sendLead } from '../../lib/leads'

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

function Range({ id, label, hint, value, set, min, max, step, show }: {
  id: string; label: string; hint?: string; value: number; set: (v: number) => void; min: number; max: number; step: number; show: (v: number) => string
}) {
  return (
    <div className="calc__row">
      <div className="calc__top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{show(value)}</output>
      </div>
      <input id={id} className="range" type="range" min={min} max={max} step={step} value={value} aria-valuetext={show(value)} onChange={e => set(Number(e.target.value))} />
      {hint && <span className="cap">{hint}</span>}
    </div>
  )
}

export default function Calculator() {
  const d = CALC_DEFAULTS
  const [enquiries, setEnquiries] = useState(d.enquiries)
  const [value, setValue] = useState(d.value)
  const [slow, setSlow] = useState(d.slow)
  const [cold, setCold] = useState(d.cold)
  const [close, setClose] = useState(d.close)
  const [people, setPeople] = useState(d.people)
  const [hours, setHours] = useState(d.hours)
  const [rate, setRate] = useState(d.rate)

  const lateEnquiries = enquiries * (slow / 100)
  const lostCustomers = lateEnquiries * (cold / 100) * (close / 100)
  const missed = lostCustomers * value
  const manual = people * hours * 22 * rate
  const total = missed + manual

  const message = [
    'Hi, I used the revenue calculator on your site.',
    `Enquiries a month: ${enquiries}. Average value of a customer: ${inr(value)}.`,
    `${slow}% of enquiries wait more than an hour for a reply. About ${cold}% of those go cold. ${close}% of enquiries normally become customers.`,
    `${people} people lose about ${hours} hours a day to repetitive work, at ${inr(rate)} an hour.`,
    `Estimate: about ${inr(missed)} of revenue missed and ${inr(manual)} of time lost every month (${inr(total)} in total).`,
    'Can we check the real numbers?',
  ].join('\n')

  return (
    <section className="sec" id="calculator" aria-labelledby="calc-h" style={{ background: 'var(--bg2)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
      <div className="cw">
        <div className="sec-head">
          <h2 id="calc-h" className="h2">How much revenue are you missing?</h2>
          <p className="sub">Slow replies and manual work both cost money, and neither shows up on a bill. Move the sliders to match your business and see a rough monthly figure.</p>
        </div>
        <div className="calc">
          <div className="calc__live" aria-hidden>
            <span>Cost of the status quo</span>
            <b>{inr(total)}<small> /month</small></b>
          </div>
          <div className="calc__inputs">
            <fieldset>
              <legend>Enquiries and replies</legend>
              <Range id="c-enq" label="Enquiries a month" value={enquiries} set={setEnquiries} min={10} max={1000} step={10} show={v => String(v)} />
              <Range id="c-val" label="Average value of one customer" value={value} set={setValue} min={1000} max={500000} step={1000} show={inr} />
              <Range id="c-slow" label="Enquiries that wait more than an hour for a reply" value={slow} set={setSlow} min={0} max={100} step={5} show={v => `${v}%`} />
              <Range id="c-cold" label="Of those, how many go cold" hint="An assumption. Ask yourself how many you think you lose." value={cold} set={setCold} min={0} max={100} step={5} show={v => `${v}%`} />
              <Range id="c-close" label="Enquiries that normally become customers" value={close} set={setClose} min={1} max={80} step={1} show={v => `${v}%`} />
            </fieldset>
            <fieldset>
              <legend>Manual work</legend>
              <Range id="c-ppl" label="People doing repetitive work" value={people} set={setPeople} min={1} max={30} step={1} show={v => String(v)} />
              <Range id="c-hrs" label="Hours a day each person loses to it" value={hours} set={setHours} min={0.5} max={6} step={0.5} show={v => `${v}`} />
              <Range id="c-rate" label="Cost of one hour of their time" value={rate} set={setRate} min={100} max={2000} step={50} show={inr} />
            </fieldset>
          </div>
          <div className="calc__out receipt" aria-live="polite">
            <div className="receipt__head" aria-hidden><b>CREATEDBYMOHIT</b><span>Estimate, cost of doing nothing</span></div>
            <p className="cap">Estimated cost of the status quo</p>
            <p className="calc__total" key={total}>{inr(total)}<span> a month</span></p>
            <dl>
              <div><dt>Revenue from enquiries that slip away</dt><dd>{inr(missed)}</dd></div>
              <div><dt>Team time spent on manual work</dt><dd>{inr(manual)}</dd></div>
              <div><dt>Over a year</dt><dd>{inr(total * 12)}</dd></div>
            </dl>
            <p className="calc__note">A rough estimate built from your own numbers, not a promise of results. A 30-minute call replaces the guesses with real figures.</p>
            <div className="calc__actions">
              <a className="btn btn--primary" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => sendLead('calculator', { note: message })}>Send my numbers on WhatsApp</a>
              <Link className="btn" to="/booking">Book a call to check them</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
