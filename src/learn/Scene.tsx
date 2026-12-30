import { useEffect, useRef } from 'react'
import type { SeasonKey } from './seasons'

// The moving festival scene behind the dark sections of /learn. Decorative only.
// Stops when off screen; shows one still frame for people who prefer less motion.
type Ctx = CanvasRenderingContext2D
type Draw = (c: Ctx, w: number, h: number, t: number) => void
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const TAU = Math.PI * 2

/* New Year: snow in three depths, a few large crystals, slow fireworks and a snow bank along the bottom */
function newYear(quiet: boolean): Draw {
  const flakes = Array.from({ length: 170 }, (_, i) => { const z = i < 12 ? 1 : i < 60 ? 0.6 : 0.3; return { x: Math.random(), y: Math.random(), z, r: i < 12 ? rnd(6, 10) : z * rnd(3, 5.5), s: rnd(0.7, 1.3), p: rnd(0, TAU) } })
  const COL = ['#FFD66B', '#A5FF82', '#FFFFFF', '#8FD3FF', '#FF9FB2']
  let bursts: { x: number; y: number; t: number; col: string; n: number; v: number }[] = [], next = 0.6
  return (c, w, h, t) => {
    if (!quiet) {
      if (t > next) { bursts.push({ x: rnd(0.08, 0.92), y: w < 760 ? rnd(0.01, 0.09) : rnd(0.08, 0.36), t, col: COL[Math.floor(rnd(0, COL.length))], n: Math.round(rnd(26, 38)), v: w < 760 ? rnd(40, 62) : rnd(70, 120) }); next = t + rnd(1.3, 2.6) }
      bursts = bursts.filter(b => t - b.t < 2)
      c.lineCap = 'round'
      for (const b of bursts) {
        const a = t - b.t, reach = b.v * (1 - Math.exp(-2.6 * a)), tail = b.v * (1 - Math.exp(-2.6 * Math.max(0, a - 0.14)))
        c.strokeStyle = b.col; c.globalAlpha = Math.max(0, 1 - a / 2) * 0.85; c.lineWidth = 2.2
        c.beginPath()
        for (let i = 0; i < b.n; i++) {
          const g = (i / b.n) * TAU, k = i % 2 ? 1 : 0.62, d = 22 * a * a
          c.moveTo(b.x * w + Math.cos(g) * tail * k, b.y * h + Math.sin(g) * tail * k + d); c.lineTo(b.x * w + Math.cos(g) * reach * k, b.y * h + Math.sin(g) * reach * k + d)
        }
        c.stroke()
      }
    }
    const n = Math.min(flakes.length, Math.round(w * h / 5200) + 12)
    for (let i = 0; i < n; i++) {
      const f = flakes[i], x = ((f.x + Math.sin(t * 0.5 * f.s + f.p) * 0.018 * f.z + t * 0.006 * f.z) % 1 + 1) % 1 * w, y = ((f.y + t * (0.025 + f.z * 0.055) * f.s) % 1.06 - 0.03) * h
      c.globalAlpha = 0.35 + f.z * 0.5
      if (i < 12) {
        c.save(); c.translate(x, y); c.rotate(t * 0.35 * f.s + f.p); c.strokeStyle = '#E4F1FF'; c.lineWidth = 1.5; c.beginPath()
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6, ax = Math.cos(a), ay = Math.sin(a); c.moveTo(0, 0); c.lineTo(ax * f.r, ay * f.r); for (const s of [-0.6, 0.6]) { c.moveTo(ax * f.r * 0.55, ay * f.r * 0.55); c.lineTo(ax * f.r * 0.55 + Math.cos(a + s) * f.r * 0.36, ay * f.r * 0.55 + Math.sin(a + s) * f.r * 0.36) } }
        c.stroke(); c.restore()
      } else { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, f.r * 0.62, 0, TAU); c.fill() }
    }
    c.globalAlpha = 1
    if (!quiet) for (const [amp, base, col] of [[13, 34, 'rgba(214,230,250,.55)'], [9, 17, '#FFFFFF']] as const) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, h)
      for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, h - base - Math.sin(x * 0.006 + amp) * amp - Math.sin(x * 0.017 + amp * 2) * amp * 0.45)
      c.lineTo(w + 12, h); c.fill()
    }
  }
}

/* Makar Sankranti: a warm sun and paper kites pulling on their strings */
function sankranti(quiet: boolean): Draw {
  const SETS = [['#FF5C8A', '#FFD23F'], ['#FF8A1F', '#FFF3D6'], ['#A5FF82', '#0F6B3A'], ['#FFD23F', '#D7263D'], ['#FFFFFF', '#FF5C8A'], ['#B07CFF', '#FFD23F'], ['#FF7A3D', '#FFD23F'], ['#7CF0D0', '#FF5C8A']]
  // x, y, size: big ones near the edges, small ones far away
  const wide = [[0.045, 0.27, 50], [0.955, 0.17, 62], [0.5, 0.13, 38], [0.7, 0.09, 24], [0.34, 0.08, 20], [0.93, 0.78, 34], [0.53, 0.84, 30], [0.84, 0.06, 18]]
  const slim = [[0.09, 0.004, 19], [0.72, -0.004, 14], [0.965, 0.33, 15], [0.03, 0.375, 14], [0.1, 0.9, 20]]
  const kite = (c: Ctx, s: number, a: string, b: string) => {
    const tri = (p: number[][], col: string) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s))); c.closePath(); c.fill() }
    tri([[0, -1], [-0.86, 0], [0, 0]], a); tri([[0, -1], [0.86, 0], [0, 0]], b); tri([[-0.86, 0], [0, 1], [0, 0]], b); tri([[0.86, 0], [0, 1], [0, 0]], a)
    tri([[0, 0.92], [-0.24, 1.3], [0.24, 1.3]], a)
    c.strokeStyle = 'rgba(20,20,40,.55)'; c.lineWidth = Math.max(1, s * 0.035); c.beginPath(); c.moveTo(0, -s); c.lineTo(0, s); c.moveTo(-0.86 * s, 0); c.quadraticCurveTo(0, -s * 0.62, 0.86 * s, 0); c.stroke()
  }
  return (c, w, h, t) => {
    const list = w < 760 ? slim : wide, sun = Math.min(w, 900) * (w < 760 ? 0.13 : 0.17), sx = w * (w < 760 ? 0.98 : 0.985), sy = h * 0.02
    if (!quiet) { for (const [k, a] of [[1.55, 0.12], [1.25, 0.18], [1, 1]]) { c.globalAlpha = a; c.fillStyle = '#FFC53D'; c.beginPath(); c.arc(sx, sy, sun * k, 0, TAU); c.fill() } }
    c.globalAlpha = 1
    list.forEach(([kx, ky, s], i) => {
      if (quiet && i > 4) return
      const q = i * 1.7, dive = Math.pow(Math.max(0, Math.sin(t * 0.32 + q * 2)), 8)
      const x = kx * w + Math.sin(t * 0.55 + q) * s * 0.75, y = (quiet ? 0.14 + (i % 3) * 0.16 : ky) * h + s + Math.sin(t * 0.8 + q * 1.4) * s * 0.4 + dive * s * 0.9
      const tilt = Math.sin(t * 0.9 + q) * 0.22 + (kx < 0.5 ? 0.24 : -0.24) + dive * 0.5
      const ex = x + (kx < 0.5 ? -1 : 1) * w * (w < 760 ? 0.2 : 0.12), ey = h + 40
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (ex - x) * 0.15, y + (ey - y) * 0.62, ex, ey); c.stroke()
      c.save(); c.translate(x, y); c.rotate(tilt); kite(c, s, SETS[i % SETS.length][0], SETS[i % SETS.length][1]); c.restore()
    })
  }
}

/* Republic Day: a three-jet flypast leaving saffron, white and green smoke, and falling petals */
function republic(quiet: boolean): Draw {
  const COL = ['#FF9A33', '#FFFFFF', '#1FA84A'], LOOP = 9
  const petals = Array.from({ length: 46 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: rnd(0.6, 1.3), p: rnd(0, TAU), r: rnd(4, 8), col: COL[i % 3] }))
  return (c, w, h, t) => {
    if (!quiet) {
      const small = w < 760, cyc = (t + 2.6) % LOOP, turn = Math.floor((t + 2.6) / LOOP) % 2 === 1, gap = small ? 8 : turn ? 15 : 26
      // fly along the top edge, or climb behind the video, so the smoke never sits under the headline
      const at = (p: number, lane: number) => (small || turn
        ? [(-0.06 + p * 1.14) * w, (small ? 14 : 34) + Math.sin(p * Math.PI) * (small ? 5 : 16) + lane * gap] as const
        : [(0.4 + p * 0.68) * w, (1.06 - p * 1.12 + Math.sin(p * Math.PI) * 0.1) * h + lane * gap] as const)
      const head = cyc / 4.2
      c.lineCap = 'butt'; c.lineJoin = 'round'
      for (let l = 0; l < 3; l++) {
        const steps = 46
        for (let i = 0; i < steps; i++) {
          const p0 = i / steps, p1 = (i + 1.02) / steps
          if (p0 > head) break
          const age = (head - p0) * 4.2, a = Math.max(0, 1 - age / 6.4) * (small ? 0.55 : 0.6) * Math.min(1, (LOOP - cyc) / 1.2)
          if (a <= 0) continue
          const A = at(p0, l - 1), B = at(Math.min(p1, head), l - 1)
          c.globalAlpha = a; c.strokeStyle = COL[l]; c.lineWidth = (small ? 4 : turn ? 7 : 9) + age * (small ? 0.7 : turn ? 1.4 : 3); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke()
        }
        if (head < 1.05) {
          const [x, y] = at(head, l - 1), [bx, by] = at(head - 0.01, l - 1), s = small ? 6 : turn ? 10 : 15
          c.globalAlpha = 1; c.save(); c.translate(x, y); c.rotate(Math.atan2(y - by, x - bx)); c.fillStyle = '#E9EEF8'
          c.beginPath(); c.moveTo(s * 1.5, 0); c.lineTo(-s * 0.2, -s * 0.22); c.lineTo(-s * 0.9, -s); c.lineTo(-s * 0.75, -s * 0.2); c.lineTo(-s * 1.2, 0); c.lineTo(-s * 0.75, s * 0.2); c.lineTo(-s * 0.9, s); c.lineTo(-s * 0.2, s * 0.22); c.closePath(); c.fill(); c.restore()
        }
      }
    }
    const n = w < 760 ? 22 : 46
    for (let i = 0; i < n; i++) {
      const p = petals[i], x = ((p.x + Math.sin(t * 0.6 * p.s + p.p) * 0.03) % 1 + 1) % 1 * w, y = ((p.y + t * 0.04 * p.s) % 1.06 - 0.03) * h
      c.save(); c.translate(x, y); c.rotate(t * 0.8 * p.s + p.p); c.globalAlpha = 0.75; c.fillStyle = p.col; c.beginPath(); c.ellipse(0, 0, p.r, p.r * (0.35 + 0.25 * Math.abs(Math.sin(t + p.p))), 0, 0, TAU); c.fill(); c.restore()
    }
    c.globalAlpha = 1
  }
}

const MAKE: Partial<Record<SeasonKey, (quiet: boolean) => Draw>> = { newyear: newYear, sankranti, republic }

export default function Scene({ kind, quiet = false }: { kind: SeasonKey; quiet?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current, make = MAKE[kind], c = el?.getContext('2d')
    if (!el || !make || !c) return
    const draw = make(quiet), still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, on = false, last = 0, clock = 3.4
    const paint = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5), w = el.clientWidth, h = el.clientHeight
      if (!w || !h) return
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d) }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); draw(c, w, h, clock)
    }
    const loop = (now: number) => { if (now - last > 31) { clock += Math.min(0.06, (now - last) / 1000); last = now; paint() } raf = on ? requestAnimationFrame(loop) : 0 }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !still && !raf) raf = requestAnimationFrame(loop) })
    const ro = new ResizeObserver(paint); ro.observe(el); io.observe(el)
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [kind, quiet])
  return MAKE[kind] ? <canvas ref={ref} className="ln-scene" aria-hidden /> : null
}
