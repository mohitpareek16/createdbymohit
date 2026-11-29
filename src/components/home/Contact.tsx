import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EMAIL, WEB3FORMS_KEY, whatsappLink } from '../../data/studio'

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

const BUDGETS = ['Not sure yet', 'Under ₹50,000', '₹50,000 to ₹1,50,000', '₹1,50,000 to ₹5,00,000', '₹5,00,000+']

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle')

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (!WEB3FORMS_KEY) {
      const body = [
        `Name: ${data.get('name')}`,
        `Email: ${data.get('email')}`,
        `Company: ${data.get('company') || '-'}`,
        `Budget: ${data.get('budget') || '-'}`,
        '',
        'What I want to solve:',
        `${data.get('problem')}`,
        '',
        `${data.get('details') || ''}`,
      ].join('\n')
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Problem to solve: ${data.get('company') || data.get('name')}`)}&body=${encodeURIComponent(body)}`
      setStatus('mailto')
      return
    }
    setStatus('sending')
    data.append('access_key', WEB3FORMS_KEY)
    data.append('subject', `New enquiry from ${data.get('name')}, createdbymohit.com`)
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data })
      const json = await res.json()
      if (json.success) { setStatus('sent'); form.reset() } else setStatus('error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="q q--band" id="contact" aria-labelledby="contact-head">
      <div className="container contact">
        <div>
          <h2 id="contact-head">What’s slowing your business down?</h2>
          <p className="lead" style={{ marginTop: 'var(--space-lg)' }}>Tell us what’s not working. We’ll figure out a better way to make it work, and tell you honestly if it isn’t worth building.</p>
          <dl className="facts contact__lines">
            <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`} className="link">{EMAIL}</a></dd></div>
            <div><dt>WhatsApp</dt><dd><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link">+91 63506 66858</a></dd></div>
            <div><dt>Studio</dt><dd>Jaipur, India, UTC +5:30</dd></div>
            <div><dt>Reply</dt><dd>Within one working day</dd></div>
            <div><dt>Call</dt><dd><Link to="/call" className="link">Book a 30-minute problem call</Link></dd></div>
          </dl>
        </div>

        {status === 'sent' ? (
          <div role="status" className="crop crop--sheet" style={{ background: 'var(--color-paper-hi)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sheet)', alignSelf: 'start' }}>
            <p className="font-display" style={{ fontSize: 'var(--text-2xl)' }}>Thank you.</p>
            <p className="muted" style={{ marginTop: 'var(--space-sm)' }}>Your message is in. Mohit will reply within one working day.</p>
            <button type="button" className="btn" style={{ marginTop: 'var(--space-lg)' }} onClick={() => setStatus('idle')}>Send another</button>
          </div>
        ) : (
          <form onSubmit={submit} className="form" noValidate={false}>
            <div className="form__two">
              <label className="field"><span>Name</span><input type="text" name="name" required autoComplete="name" /></label>
              <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" inputMode="email" /></label>
            </div>
            <label className="field"><span>Company or brand (optional)</span><input type="text" name="company" autoComplete="organization" /></label>
            <label className="field"><span>What problem are you trying to solve?</span>
              <textarea name="problem" required rows={3} placeholder="Our team spends hours every day moving orders between three tools." />
            </label>
            <label className="field"><span>Budget (optional)</span>
              <select name="budget" defaultValue="">
                <option value="" disabled>Select a range</option>
                {BUDGETS.map(b => <option key={b}>{b}</option>)}
              </select>
            </label>
            <label className="field"><span>Anything else (optional)</span>
              <textarea name="details" rows={3} placeholder="Tools you use, timelines, links" />
            </label>
            <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" hidden />
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-md)' }}>
              <button type="submit" className="btn btn--primary" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Discuss your problem'}
              </button>
            </div>
            <p className={`form__status${status === 'error' ? ' form__status--error' : ''}`} role="status">
              {status === 'mailto' && 'Your email app should have opened with the message ready to send.'}
              {status === 'error' && `That didn’t go through. Please email ${EMAIL}.`}
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
