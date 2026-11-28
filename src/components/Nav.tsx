import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const LINKS = [
  { label: 'Work',     to: '/#work' },
  { label: 'Approach', to: '/#approach' },
  { label: 'About',    to: '/#about' },
  { label: 'Insights', to: '/blog' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => { setOpen(false) }, [pathname, hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <header className="nav proof">
      <div className="container nav__bar">
        <Link to="/" className="nav__mark" aria-label="CreatedByMohit, home">CreatedByMohit</Link>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map(l => <Link key={l.label} to={l.to}>{l.label}</Link>)}
          <Link to="/#contact" className="btn btn--quiet">Let’s talk</Link>
        </nav>
        <button type="button" className="nav__menu" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="nav-sheet">
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="nav-sheet" className="nav__sheet" aria-label="Mobile">
          <div className="container">
            {[...LINKS, { label: 'Let’s talk', to: '/#contact' }].map(l => <Link key={l.label} to={l.to}>{l.label}</Link>)}
            <p style={{ marginTop: 'var(--space-xl)' }}><a href="mailto:hello@createdbymohit.com" className="link">hello@createdbymohit.com</a></p>
          </div>
        </nav>
      )}
    </header>
  )
}
