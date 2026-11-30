import { useEffect, useRef, useState } from 'react'
import { getAllWebsites } from '../../data/websites'
import { workShot } from '../../data/shots'

// The 31 projects on a curved band that drifts on its own, follows scroll speed and can be dragged.
export default function Ribbon() {
  const sites = getAllWebsites()
  const wrap = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLAnchorElement | null)[]>([])
  const [center, setCenter] = useState(0)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const n = sites.length
    let offset = 0, vel = reduce ? 0 : 0.6, drag = false, lastX = 0, lastScroll = scrollY, raf = 0, shown = -1, moved = 0
    const step = () => {
      const w = el.clientWidth
      const cw = Math.min(380, Math.max(220, w * 0.26)), gap = cw * 0.08, pitch = cw + gap
      const total = n * pitch, R = Math.max(w * 0.42, 420)
      if (!drag) {
        const sv = scrollY - lastScroll; lastScroll = scrollY
        vel += ((reduce ? 0 : 0.6) + sv * 0.08 - vel) * 0.06
        offset += vel
      }
      let best = 0, bestD = Infinity
      for (let i = 0; i < n; i++) {
        const c = cards.current[i]; if (!c) continue
        let x = i * pitch - offset
        x = ((x % total) + total) % total; if (x > total / 2) x -= total
        const a = Math.max(-1.45, Math.min(1.45, x / R))
        const tx = Math.sin(a) * R * 1.25, tz = (1 - Math.cos(a)) * R * 1.1, ry = -a * 57.3 * 1.05, sk = Math.sin(a * 2) * 4
        c.style.width = `${cw}px`
        c.style.transform = `translate3d(calc(-50% + ${tx}px), calc(-50% + ${Math.sin(a) * 26}px), ${tz}px) rotateY(${ry}deg) rotateZ(${sk}deg)`
        c.style.opacity = Math.abs(a) > 1.4 ? '0' : '1'
        if (Math.abs(x) < bestD) { bestD = Math.abs(x); best = i }
      }
      if (best !== shown) { shown = best; setCenter(best) }
      raf = requestAnimationFrame(step)
    }
    const down = (e: PointerEvent) => { drag = true; moved = 0; lastX = e.clientX; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); offset -= dx; vel = -dx }
    const up = () => { drag = false }
    const click = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation() } }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
    }
  }, [sites.length])

  const c = sites[center]
  return (
    <section className="ribbon-sec" id="clients" aria-labelledby="clients-h">
      <div className="cw ribbon-head">
        <h2 id="clients-h" className="clients__h"><span className="ribbon-n">{sites.length}</span> brands we’ve built for</h2>
        <p className="ribbon-hint">Drag to look around</p>
      </div>
      <div className="ribbon" ref={wrap} data-cursor="Drag">
        <div className="ribbon__stage">
          {sites.map((s, i) => (
            <a key={s.slug} ref={el => { cards.current[i] = el }} href={s.url} target="_blank" rel="noopener noreferrer" className="ribbon__card" draggable={false} aria-label={`${s.title}, ${s.category}. Opens the live site`}>
              {workShot(s.slug)
                ? <img src={workShot(s.slug)} alt="" loading="lazy" decoding="async" draggable={false} />
                : <span className="ribbon__ph" style={{ background: s.gradient }}><b>{s.title}</b></span>}
            </a>
          ))}
        </div>
      </div>
      <p className="ribbon-cap" aria-live="polite"><b>{c.title}</b><span>{c.category}, {c.year}</span></p>
    </section>
  )
}
