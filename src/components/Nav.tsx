import { track } from '../lib/analytics'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const TABS = [
  { label: 'Our view', id: 'view' },
  { label: 'Industries', id: 'industries' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'Insights', id: 'insights' },
  { label: 'FAQ', id: 'faq' },
]

function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'))
  useEffect(() => {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark')
    else document.documentElement.removeAttribute('data-theme')
    try { localStorage.setItem('cbm-theme-v2', theme) } catch { /* private mode */ }
    window.dispatchEvent(new Event('cbm:theme'))
  }, [theme])
  return [theme, () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))] as const
}

export function Logo() {
  return <span className="logo">createdby<b>mohit</b></span>
}

export default function Nav() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [theme, toggle] = useTheme()
  const tabsRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    if (!home) return
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setActive(e.target.id) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    const watch = () => { io.disconnect(); TABS.forEach(t => { const el = document.getElementById(t.id); if (el) io.observe(el) }) }
    watch()
    window.addEventListener('cbm:sections', watch)
    return () => { io.disconnect(); window.removeEventListener('cbm:sections', watch) }
  }, [home])

  const movePill = (el: HTMLElement | null) => {
    const pill = pillRef.current, box = tabsRef.current
    if (!pill || !box) return
    if (!el) { pill.style.opacity = '0'; return }
    pill.style.opacity = '1'
    pill.style.width = `${el.offsetWidth}px`
    pill.style.transform = `translateX(${el.offsetLeft}px)`
  }

  useEffect(() => {
    movePill(active ? tabsRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`) ?? null : null)
  }, [active])

  const href = (id: string) => (home ? `#${id}` : `/#${id}`)

  return (
    <>
      <header className={`mj-nav${scrolled || open ? ' is-scrolled' : ''}`}>
        <div className="cw mj-nav__bar">
          <Link to="/" aria-label="CreatedByMohit, home"><Logo /></Link>
          <nav aria-label="Sections">
            <div className="mj-tabs" ref={tabsRef} onMouseLeave={() => movePill(active ? tabsRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`) ?? null : null)}>
              <span className="mj-pill" ref={pillRef} aria-hidden />
              {TABS.map(t => (
                <a key={t.id} href={href(t.id)} data-id={t.id} className={active === t.id ? 'is-on' : ''}
                  onMouseEnter={e => movePill(e.currentTarget)} onFocus={e => movePill(e.currentTarget)}>{t.label}</a>
              ))}
              <Link to="/learn" className="mj-course" onClick={() => track('home_course_click', { placement: 'nav' })}>Course <i>New</i></Link>
              <Link to="/real-estate" className={pathname === '/real-estate' ? 'is-on' : ''} aria-current={pathname === '/real-estate' ? 'page' : undefined}>Real estate</Link>
            </div>
          </nav>
          <div className="mj-right">
            <button type="button" className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              {theme === 'dark'
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" /></svg>}
            </button>
            <Link to="/booking" className="btn btn--primary btn--quiet mj-nav__cta">Book a call</Link>
            <button type="button" className="icon-btn mj-burger" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="mj-sheet" aria-label={open ? 'Close menu' : 'Open menu'}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>{open ? <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></> : <><path d="M4 8h16" /><path d="M4 16h16" /></>}</svg>
            </button>
          </div>
        </div>
      </header>
      {open && (
        <nav id="mj-sheet" className="mj-sheet" aria-label="Menu">
          <div className="cw">
            {TABS.map(t => <a key={t.id} href={href(t.id)} onClick={() => setOpen(false)}>{t.label}</a>)}
            <Link to="/learn" onClick={() => { track('home_course_click', { placement: 'menu' }); setOpen(false) }}>Course: 34 leads in a day</Link>
            <Link to="/real-estate">Real estate</Link>
            <Link to="/about">About</Link>
            <Link to="/blog">All articles</Link>
            <Link to="/booking">Book a call</Link>
            <p style={{ marginTop: 24 }}><a href="mailto:mohitpareekyo@gmail.com" style={{ fontSize: 16, fontWeight: 400, border: 0 }}>mohitpareekyo@gmail.com</a></p>
          </div>
        </nav>
      )}
    </>
  )
}
