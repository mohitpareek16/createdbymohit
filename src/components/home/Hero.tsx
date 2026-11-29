import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'

const WORD = 'CreatedByMohit'
const FS = 200
const UPM = 1000
const METRICS = [
  { name: 'Ascender', v: 800 },
  { name: 'Cap height', v: 700 },
  { name: 'x-height', v: 520 },
  { name: 'Baseline', v: 0 },
  { name: 'Descender', v: -247 },
]
const u = (v: number) => -(v / UPM) * FS
const X = 0.52 * FS

type Probe = { x: number; w: number; ch: string; adv: number } | null

function Wordmark() {
  const textRef = useRef<SVGTextElement>(null)
  const [width, setWidth] = useState(1460)
  const [probe, setProbe] = useState<Probe>(null)

  useEffect(() => {
    let alive = true
    const measure = () => { if (alive && textRef.current) setWidth(Math.ceil(textRef.current.getComputedTextLength())) }
    document.fonts?.ready.then(measure)
    measure()
    return () => { alive = false }
  }, [])

  const left = -X - 24
  const right = width + X + 24
  const readX = right + 20
  const top = u(800) - 30
  const bottom = u(-247) + 30
  const vbW = readX + 230 - left

  const measureAt = (e: PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const t = textRef.current
    if (!t) return
    const pt = svg.createSVGPoint()
    pt.x = e.clientX; pt.y = e.clientY
    const m = svg.getScreenCTM()
    if (!m) return
    const p = pt.matrixTransform(m.inverse())
    p.y = u(300)
    const i = t.getCharNumAtPosition(p)
    if (i < 0) { setProbe(null); return }
    const box = t.getExtentOfChar(i)
    setProbe({ x: box.x, w: box.width, ch: WORD[i], adv: Math.round((box.width / FS) * UPM) })
  }

  return (
    <div className="mark">
      <svg viewBox={`${left} ${top} ${vbW} ${bottom - top}`} role="img"
        aria-label="The CreatedByMohit wordmark set in Hedvig Letters Serif on its ascender, cap height, x-height, baseline and descender guides"
        onPointerMove={measureAt} onPointerDown={measureAt} onPointerLeave={() => setProbe(null)}>
        <rect className="mark__box" x={left + 4} y={u(800)} width={X} height={X} />
        <rect className="mark__box" x={right - 4 - X} y={u(800)} width={X} height={X} />
        <rect className="mark__box" x={left + 4} y={u(-247) - X} width={X} height={X} />
        <rect className="mark__box" x={right - 4 - X} y={u(-247) - X} width={X} height={X} />
        {probe && <rect className="mark__probe" x={probe.x} y={u(800)} width={probe.w} height={u(-247) - u(800)} />}
        {METRICS.map((m, i) => (
          <g key={m.name}>
            <line className="mark__guide mark__guide--draw" style={{ animationDelay: `${i * 60}ms` }}
              x1={left} x2={right} y1={u(m.v)} y2={u(m.v)} />
            <text className="mark__read" x={readX} y={u(m.v) + 7} fontSize={20}>{m.name} {m.v.toLocaleString('en-US').replace('-', '−')}</text>
          </g>
        ))}
        <text ref={textRef} className="mark__word" x={0} y={0} fontSize={FS}>{WORD}</text>
      </svg>
      <p className="mark__readout" aria-live="polite">
        {probe ? `${probe.ch}, advance ${probe.adv} units` : 'Point at a letter to measure its advance'}
      </p>
    </div>
  )
}

export default function Hero() {
  return (
    <section className="hero proof" aria-labelledby="hero-head">
      <div className="container">
        <div>
          <div className="proof-row">
            <span>Wordmark construction</span>
            <span>Hedvig Letters Serif, in units of 1000</span>
            <span>Jaipur, India</span>
          </div>
          <div style={{ marginTop: 'var(--space-xl)' }}><Wordmark /></div>
        </div>
        <div className="hero__foot">
          <h1 id="hero-head" className="hero__head">Your business has problems. We build the solutions.</h1>
          <div className="hero__aside">
            <p className="lead">We turn business problems into working products, with design, technology and AI.</p>
            <div className="hero__actions">
              <Link to="/call" className="btn btn--primary">Book a 30-minute call</Link>
              <a href="#work" className="btn">Explore our work</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
