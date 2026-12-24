import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FEATURED, getAllWebsites } from '../../data/websites'
import { workShot } from '../../data/shots'
import { calm } from './engine'

/** Finished sites hung on the straight cord. They swing with the speed of the scroll. */
export default function Line() {
  const row = useRef<HTMLUListElement>(null)
  const all = getAllWebsites()
  const list = FEATURED.map(s => all.find(w => w.slug === s)).filter((w): w is NonNullable<typeof w> => !!w && !!workShot(w.slug))

  useEffect(() => {
    const el = row.current
    if (!el || calm()) return
    let angle = 0, speed = 0, lastX = el.scrollLeft, lastY = scrollY, raf = 0
    const swing = () => {
      const x = el.scrollLeft, y = scrollY
      speed += (x - lastX) * 0.012 + (y - lastY) * 0.004 - angle * 0.045
      lastX = x; lastY = y
      speed *= 0.94; angle = Math.max(-7, Math.min(7, angle + speed))
      el.style.setProperty('--swing', `${angle.toFixed(3)}deg`)
      raf = Math.abs(angle) + Math.abs(speed) > 0.01 ? requestAnimationFrame(swing) : 0
    }
    const go = () => { if (!raf) { raf = requestAnimationFrame(swing) } }
    let on = false
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; lastY = scrollY })
    const page = () => { if (on) go() }
    io.observe(el); el.addEventListener('scroll', go, { passive: true }); addEventListener('scroll', page, { passive: true })
    return () => { io.disconnect(); el.removeEventListener('scroll', go); removeEventListener('scroll', page); cancelAnimationFrame(raf) }
  }, [])
  const by = (d: number) => row.current?.scrollBy({ left: d * Math.min(innerWidth * 0.8, 760), behavior: calm() ? 'auto' : 'smooth' })

  return (
    <section className="uw" id="work" aria-labelledby="work-h">
      <div className="cw uw__head">
        <h2 id="work-h">Work we’ve shipped</h2>
        <div className="uw__nav">
          <Link to="/work" className="btn">See all our work</Link>
          <button type="button" onClick={() => by(-1)} aria-label="Previous projects"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 12H4M10 6l-6 6 6 6" /></svg></button>
          <button type="button" onClick={() => by(1)} aria-label="More projects"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12h16M14 6l6 6-6 6" /></svg></button>
        </div>
      </div>
      <div className="uw__line">
        <i className="uw__cord" aria-hidden />
        <ul ref={row} tabIndex={0} aria-label="Projects, scroll sideways">
          {list.map((s, n) => (
            <li key={s.slug} style={{ ['--k' as string]: 0.75 + (n % 3) * 0.25 }}>
              <Link to={`/work/site/${s.slug}`}>
                <span className="uw__pegs" aria-hidden><i /><i /></span>
                <img src={workShot(s.slug)} alt="" width={960} height={600} loading={n < 3 ? 'eager' : 'lazy'} decoding="async" />
                <b>{s.title}</b><span>{s.category}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
