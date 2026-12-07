import { useEffect, useState } from 'react'

const LINES = ['We audit your company.', 'Find the problems.', 'Solve them.', 'Increase your margin.']
const STEP = 700

// Opening: our four steps appear one by one, then the screen lifts. Plays once per visit.
// Skipped for people who ask for reduced motion.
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
    const ids: number[] = []
    LINES.forEach((_, i) => ids.push(window.setTimeout(() => setN(i + 1), 250 + i * STEP)))
    ids.push(window.setTimeout(() => setPhase('open'), 250 + LINES.length * STEP + 650))
    return () => ids.forEach(clearTimeout)
  }, [phase])

  useEffect(() => {
    if (phase !== 'open') return
    try { sessionStorage.setItem('cbm-intro', '1') } catch { /* private mode */ }
    const t = window.setTimeout(() => { setPhase('done'); document.documentElement.style.overflow = '' }, 900)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'done') return null
  return (
    <div className={`opener${phase === 'open' ? ' is-open' : ''}`} role="status" aria-label={LINES.join(' ')}>
      <ol className="opener__steps" aria-hidden>
        {LINES.map((l, i) => (
          <li key={l} className={i < n ? 'is-on' : ''} style={{ ['--i' as string]: i }}>
            <span className="opener__no">0{i + 1}</span>
            <span className="opener__txt">{l}</span>
          </li>
        ))}
      </ol>
      <div className="opener__bar" aria-hidden><i style={{ transform: `scaleX(${n / LINES.length})` }} /></div>
      <span className="opener__brand" aria-hidden>createdby<b>mohit</b></span>
    </div>
  )
}
