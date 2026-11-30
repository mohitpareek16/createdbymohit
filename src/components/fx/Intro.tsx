import { useEffect, useState } from 'react'

// A short opening: the wordmark inside a breathing green ring, a counter, then the ring opens onto the page.
// Plays once per visit. Skipped for reduced motion.
export default function Intro() {
  const [phase, setPhase] = useState<'run' | 'open' | 'done'>(() => {
    try {
      if (sessionStorage.getItem('cbm-intro') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
    } catch { return 'done' }
    return 'run'
  })
  const [n, setN] = useState(0)

  useEffect(() => {
    if (phase !== 'run') return
    document.documentElement.style.overflow = 'hidden'
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min((t - t0) / 1500, 1)
      setN(Math.round(100 * (1 - Math.pow(1 - k, 2.4))))
      if (k < 1) raf = requestAnimationFrame(tick)
      else window.setTimeout(() => setPhase('open'), 220)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase])

  useEffect(() => {
    if (phase !== 'open') return
    try { sessionStorage.setItem('cbm-intro', '1') } catch { /* private mode */ }
    const t = window.setTimeout(() => { setPhase('done'); document.documentElement.style.overflow = '' }, 1100)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'done') return null
  return (
    <div className={`opener${phase === 'open' ? ' is-open' : ''}`} aria-hidden>
      <div className="opener__mark">
        <svg viewBox="0 0 400 400" className="opener__ring">
          <path fill="none" stroke="currentColor" strokeWidth="1.5" d="M200,40 C290,38 362,110 360,200 C358,292 288,362 200,360 C110,358 40,290 40,200 C40,108 110,42 200,40 Z">
            <animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="
              M200,40 C290,38 362,110 360,200 C358,292 288,362 200,360 C110,358 40,290 40,200 C40,108 110,42 200,40 Z;
              M200,52 C300,30 350,120 352,204 C356,300 280,350 196,356 C100,362 50,280 46,196 C42,100 120,70 200,52 Z;
              M200,44 C280,50 368,100 356,196 C346,290 296,372 204,352 C120,350 30,300 44,204 C56,112 100,36 200,44 Z;
              M200,40 C290,38 362,110 360,200 C358,292 288,362 200,360 C110,358 40,290 40,200 C40,108 110,42 200,40 Z" />
          </path>
          <circle r="5" fill="currentColor">
            <animateMotion dur="2.4s" repeatCount="indefinite" path="M200,40 C290,38 362,110 360,200 C358,292 288,362 200,360 C110,358 40,290 40,200 C40,108 110,42 200,40 Z" />
          </circle>
        </svg>
        <span className="opener__word">createdby<b>mohit</b></span>
      </div>
      <span className="opener__count">{String(n).padStart(3, '0')}</span>
      <span className="opener__line">Find the problem. Build the fix.</span>
    </div>
  )
}
