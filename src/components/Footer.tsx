import { Link } from 'react-router-dom'
import { SOCIALS, EMAIL, whatsappLink } from '../data/studio'

const PAGES = [
  { label: 'Work',     to: '/#work' },
  { label: 'Approach', to: '/#approach' },
  { label: 'About',    to: '/#about' },
  { label: 'Insights', to: '/blog' },
  { label: 'Book a call', to: '/call' },
  { label: 'Checklist', to: '/checklist' },
  { label: 'Courses',  to: '/courses' },
]

export default function Footer() {
  return (
    <footer className="footer proof">
      <div className="container">
        <p className="footer__mast">CreatedByMohit</p>
        <p className="lead" style={{ marginTop: 'var(--space-md)' }}>We figure out what isn’t working and build a better way.</p>
        <div className="footer__cols">
          <div>
            <p className="label">Studio</p>
            <ul>{PAGES.map(p => <li key={p.label}><Link to={p.to} className="link-u">{p.label}</Link></li>)}</ul>
          </div>
          <div>
            <p className="label">Follow</p>
            <ul>{SOCIALS.map(s => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" className="link-u">{s.label}</a></li>)}</ul>
          </div>
          <div>
            <p className="label">Write</p>
            <ul>
              <li><a href={`mailto:${EMAIL}`} className="link-u">{EMAIL}</a></li>
              <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link-u" style={{ whiteSpace: 'nowrap' }}>WhatsApp +91 63506 66858</a></li>
            </ul>
          </div>
          <div>
            <p className="label">Find</p>
            <ul><li>Jaipur, India</li><li className="small">UTC +5:30</li></ul>
          </div>
        </div>
        <div className="footer__legal">
          <span>© 2026 CreatedByMohit, Mohit Pareek</span>
          <span>Designed and built in Jaipur</span>
        </div>
      </div>
    </footer>
  )
}
