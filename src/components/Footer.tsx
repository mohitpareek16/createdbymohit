import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SOCIALS, EMAIL, whatsappLink } from '../data/studio'
import AsciiWord from './AsciiWord'
import { Logo } from './Nav'

function useMagnet() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const letters = Array.from(document.querySelectorAll<HTMLElement>('.talk__c'))
    const move = (e: PointerEvent) => {
      letters.forEach(l => {
        const r = l.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
        const d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / 260)
        l.style.transform = `translate(${dx * f * 0.25}px, ${dy * f * 0.25}px)`
        l.style.color = f > 0.35 ? 'var(--acc)' : ''
      })
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])
}

export default function Footer() {
  useMagnet()
  const home = useLocation().pathname === '/'
  const to = (id: string) => (home ? `#${id}` : `/#${id}`)
  return (
    <footer className="mj-foot">
      <div className="orbs" aria-hidden><i className="orb orb--ring" /><i className="orb orb--ball" /></div>
      <div className="cw">
        <div className="mj-foot__cta">
          <div>
            <h2 className="talk" aria-label="Let’s talk."><span aria-hidden>{'Let’s talk.'.split('').map((c, i) => <span key={i} className="talk__c">{c === ' ' ? '\u00a0' : c}</span>)}</span></h2>
            <p className="talk__sub">Got a problem? Let’s fix it.</p>
          </div>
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
              <li><Link to="/real-estate">Real estate</Link></li>
              <li><Link to="/about">About</Link></li>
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
          <span className="mj-legal__links"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><span>We reply within one business day</span></span>
        </div>
      </div>
    </footer>
  )
}
