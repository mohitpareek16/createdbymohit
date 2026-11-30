import { Link, useLocation } from 'react-router-dom'
import { SOCIALS, EMAIL, whatsappLink } from '../data/studio'
import AsciiWord from './AsciiWord'
import { Logo } from './Nav'

export default function Footer() {
  const home = useLocation().pathname === '/'
  const to = (id: string) => (home ? `#${id}` : `/#${id}`)
  return (
    <footer className="mj-foot">
      <div className="orbs" aria-hidden><i className="orb orb--ring" /><i className="orb orb--ball" /></div>
      <div className="cw">
        <div className="mj-foot__cta">
          <h2>Got a problem? Let’s fix it.</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a href={to('contact')} className="btn btn--primary">Tell us your problem</a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn">Ask on WhatsApp</a>
          </div>
        </div>
        <div className="mj-foot__cols">
          <div>
            <Logo />
            <p style={{ color: 'var(--ink2)', marginTop: 14, maxWidth: '38ch' }}>A professional team of designers and builders, led by Mohit Pareek. We find what slows a business down and build the fix.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><a href={to('fix')}>What we fix</a></li>
              <li><a href={to('work')}>Work</a></li>
              <li><a href={to('pricing')}>Pricing</a></li>
              <li><Link to="/booking">Book a call</Link></li>
              <li><Link to="/checklist">Free checklist</Link></li>
              <li><Link to="/blog">Insights</Link></li>
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp +91 63506 66858</a></li>
              <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
              {SOCIALS.map(s => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
            </ul>
          </div>
        </div>
        <AsciiWord word="mohit" />
        <div className="mj-legal">
          <span>© 2026 CreatedByMohit</span>
          <span>We reply within one business day</span>
        </div>
      </div>
    </footer>
  )
}
