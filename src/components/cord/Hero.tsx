import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointer } from 'react'
import { Link } from 'react-router-dom'
import { calm, drawCord, fit } from './engine'
import { pickChip } from '../../lib/pick'
import { track } from '../../lib/analytics'

const PROBLEMS = [
  { chip: 'Missed leads', label: 'Leads go cold', knot: 'pretzel', stuck: 'Enquiries wait until morning.', fix: 'Every enquiry gets a first reply in minutes.' },
  { chip: 'Manual work', label: 'Same work, twice', knot: 'coil', stuck: 'The same details get typed three times.', fix: 'Type it once and it moves on its own.' },
  { chip: 'No clear numbers', label: 'No clear numbers', knot: 'bow', stuck: 'Nobody knows this month’s numbers.', fix: 'Sales, leads and follow-ups on one screen.' },
  { chip: 'Team confusion', label: 'It all waits for me', knot: 'snarl', stuck: 'Nothing moves until the owner decides.', fix: 'The whole team can run it without you.' },
]
const ease = (x: number) => 1 - Math.pow(1 - x, 4)

export default function Hero() {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null), handle = useRef<HTMLButtonElement>(null)
  const st = useRef({ t: 1, knot: PROBLEMS[0].knot, drag: 0, from: 0, moved: false, anim: 0, room: 300, done: 0 })

  const paint = useCallback((time = 0) => {
    const c = canvas.current; if (!c) return
    const { ctx, w, h } = fit(c); if (!ctx || !w) return
    drawCord(ctx, w, h, { knot: st.current.knot, t: st.current.t, thick: w < 700 ? 30 : Math.min(46, w * 0.031), length: w < 700 ? 5.6 : 4.3, steps: w < 700 ? 420 : 640, sway: calm() ? 0 : time / 1400 })
  }, [])

  const to = useCallback((target: number, ms: number, done?: () => void) => {
    const s = st.current, a = s.t, t0 = performance.now(), id = ++s.anim
    if (calm()) { s.t = target; paint(); done?.(); return }
    const step = (now: number) => {
      if (id !== s.anim) return
      const p = Math.min(1, (now - t0) / ms)
      s.t = a + (target - a) * ease(p)
      if (p < 1) requestAnimationFrame(step); else done?.()
    }
    requestAnimationFrame(step)
  }, [paint])

  // the page opens on a straight line that ties itself into the first problem
  useEffect(() => { const id = window.setTimeout(() => to(0, 1500), 350); return () => clearTimeout(id) }, [to])

  // repaint while on screen: a slow sway keeps the cord alive
  useEffect(() => {
    const c = canvas.current; if (!c) return
    let raf = 0, on = false
    let last = 0, shown = -1, knot = ''
    const idle = innerWidth >= 900 && matchMedia('(pointer: fine)').matches // phones save their battery
    // full speed while the cord is moving, a relaxed 24 frames a second while it only sways (computers only)
    const loop = (now: number) => { if (st.current.t !== shown || st.current.knot !== knot || (idle && now - last > 41)) { paint(now); last = now; shown = st.current.t; knot = st.current.knot } raf = on && !calm() ? requestAnimationFrame(loop) : 0 }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop) })
    io.observe(c)
    const ro = new ResizeObserver(() => paint()); ro.observe(c)
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [paint])

  const pull = (how: string) => { track('hero_untangle', { where: how, problem: PROBLEMS[i].chip }); st.current.done = performance.now(); setOpen(true); to(1, 1100) }
  const choose = (n: number) => {
    if (n === i && !open) return
    setI(n); setOpen(false)
    to(1, st.current.t > 0.9 ? 1 : 420, () => { st.current.knot = PROBLEMS[n].knot; to(0, 1000) })
  }

  const down = (e: RPointer<HTMLButtonElement>) => {
    if (open) return
    e.currentTarget.setPointerCapture(e.pointerId)
    Object.assign(st.current, { drag: e.clientX, from: st.current.t, moved: false, anim: st.current.anim + 1, room: Math.max(120, innerWidth - e.currentTarget.getBoundingClientRect().right - 16) })
  }
  const move = (e: RPointer<HTMLButtonElement>) => {
    const s = st.current
    if (!s.drag || open) return
    const dx = e.clientX - s.drag
    if (Math.abs(dx) > 4) s.moved = true
    s.t = Math.min(1, Math.max(0, s.from + dx / Math.min(420, s.room)))
    if (handle.current) handle.current.style.transform = `translateX(${Math.max(-12, Math.min(s.room, dx))}px)`
    if (calm()) paint()
  }
  const up = () => {
    const s = st.current
    if (!s.drag) return
    s.drag = 0
    if (handle.current) handle.current.style.transform = ''
    if (s.moved) { if (s.t > 0.35) pull('drag'); else to(0, 700) }
  }

  const p = PROBLEMS[i]
  return (
    <section className="uh" aria-labelledby="hero-h">
      <div className="cw uh__top">
        <h1 id="hero-h">We untangle the work that slows you down.</h1>
        <div className="uh__side">
          <p>Something in your business keeps going wrong. We find out why, then build the website, tool or automation that fixes it.</p>
          <div className="uh__cta">
            <Link to="/booking" className="btn btn--primary" onClick={() => track('book_call_click', { where: 'hero' })}>Book a free 30-minute call</Link>
            <span>Projects start from ₹1 lakh.</span>
          </div>
        </div>
      </div>
      <div className={`uh__stage${open ? ' is-open' : ''}`}>
        <canvas ref={canvas} className="uh__cord" aria-hidden />
        <div className="cw uh__say" aria-live="polite">
          <p key={`${i}${open}`}>{open ? p.fix : p.stuck}</p>
          {open
            ? <button key="fix" type="button" className="btn btn--primary" onClick={() => {
                if (performance.now() - st.current.done < 450) return // the same tap that pulled the cord
                track('hero_fix_this', { where: 'hero', problem: p.chip }); pickChip('problem', p.chip) }}>Fix this for me</button>
            : <button key="pull" type="button" ref={handle} className="uh__pull" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={() => { if (!st.current.moved) pull('tap'); st.current.moved = false }}>
                Pull it straight
                <svg viewBox="0 0 28 14" width="28" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 7h23M19 1.5 25 7l-6 5.500" /></svg>
              </button>}
        </div>
      </div>
      <div className="cw uh__pick" role="group" aria-label="What keeps going wrong?">
        <span>What keeps going wrong?</span>
        {PROBLEMS.map((q, n) => <button key={q.chip} type="button" aria-pressed={n === i} onClick={() => choose(n)}>{q.label}</button>)}
      </div>
    </section>
  )
}
