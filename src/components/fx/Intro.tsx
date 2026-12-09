import { useEffect, useState } from 'react'

const LINES = ['We audit your company.', 'Find the problems.', 'Solve them.', 'Increase your margin.']
const STEP = 190      // ms between lines
const COUNT = 780     // ms for the counter to reach 100

// Opening: our four steps appear one by one while a counter runs to 100, then the screen lifts (about 1.5 seconds).
// Plays once per visit. Tap or press any key to skip. Skipped for people who ask for reduced motion.
export default function Intro() {
  const [phase, setPhase] = useState<'run' | 'open' | 'done'>(() => {
    try {
      if (sessionStorage.getItem('cbm-intro') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
    } catch { return 'done' }
    return 'run'
  })
  const [n, setN] = useState(0)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    if (phase !== 'run') return
    document.documentElement.style.overflow = 'hidden'
    const ids: number[] = []
    LINES.forEach((_, i) => ids.push(window.setTimeout(() => setN(i + 1), 90 + i * STEP)))
    ids.push(window.setTimeout(() => setPhase('open'), 90 + COUNT + 120))
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min((t - t0) / COUNT, 1)
      setPct(Math.round(100 * (1 - Math.pow(1 - k, 2))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const skip = () => setPhase('open')
    window.addEventListener('keydown', skip, { once: true })
    return () => { ids.forEach(clearTimeout); cancelAnimationFrame(raf); window.removeEventListener('keydown', skip) }
  }, [phase])

  useEffect(() => {
    if (phase !== 'open') return
    try { sessionStorage.setItem('cbm-intro', '1') } catch { /* private mode */ }
    setN(LINES.length); setPct(100)
    const t = window.setTimeout(() => { setPhase('done'); document.documentElement.style.overflow = '' }, 480)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'done') return null
  return (
    <div className={`opener${phase === 'open' ? ' is-open' : ''}`} role="status" aria-label={LINES.join(' ')} onClick={() => phase === 'run' && setPhase('open')}>
      <ol className="opener__steps" aria-hidden>
        {LINES.map((l, i) => (
          <li key={l} className={i < n ? 'is-on' : ''}>
            <span className="opener__no">0{i + 1}</span>
            <span className="opener__txt">{l}</span>
          </li>
        ))}
      </ol>
      <div className="opener__bar" aria-hidden><i style={{ transform: `scaleX(${pct / 100})` }} /></div>
      <span className="opener__brand" aria-hidden>createdby<b>mohit</b></span>
      <span className="opener__pct" aria-hidden>{pct}%</span>
    </div>
  )
}
