import { Link, useLocation } from 'react-router-dom'
import { SOCIALS, EMAIL, whatsappLink } from '../data/studio'
import { Logo } from './Nav'

export default function Footer() {
  const home = useLocation().pathname === '/'
  const to = (id: string) => (home ? `#${id}` : `/#${id}`)
  return (
    <footer className="mj-foot">
      <div className="cw">
        <div className="mj-foot__cols">
          <div>
            <Logo />
            <p style={{ color: 'var(--ink2)', marginTop: 14, maxWidth: '38ch' }}>A professional team of designers and builders, led by Mohit Pareek. We find what slows a business down and build the fix.</p>
          </div>
          <div>
            <h3 role="heading" aria-level={2}>Explore</h3>
            <ul>
              <li><a href={to('fix')}>What we fix</a></li>
              <li><a href={to('work')}>Work</a></li>
              <li><a href={to('pricing')}>Pricing</a></li>
              <li><Link to="/booking">Book a call</Link></li>
              <li><Link to="/checklist">Free checklist</Link></li>
              <li><Link to="/real-estate">Real estate</Link></li>
              <li><Link to="/learn">Course</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/blog">Insights</Link></li>
            </ul>
          </div>
          <div>
            <h3 role="heading" aria-level={2}>Contact</h3>
            <ul>
              <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp +91 63506 66858</a></li>
              <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
              {SOCIALS.map(s => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="mj-legal">
          <span>© 2026 CreatedByMohit</span>
          <span className="mj-legal__links"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><span>We reply within one business day</span></span>
        </div>
      </div>
    </footer>
  )
}
