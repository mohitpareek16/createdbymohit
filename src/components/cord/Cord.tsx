import { useEffect, useRef } from 'react'
import { calm, drawCord, fit } from './engine'

interface Props { knot: string; thick?: number; length?: number; flip?: boolean; from?: number; to?: number; className?: string; steps?: number; caps?: boolean }

/** A cord that opens as it is scrolled through the screen. Decorative: the words beside it carry the meaning. */
export default function Cord({ knot, thick = 26, length, flip, from = 0, to = 1, className = '', steps, caps }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    let raf = 0, seen = false
    const paint = () => {
      raf = 0
      const r = c.getBoundingClientRect(), { ctx, w, h } = fit(c)
      if (!ctx || !w || !h) return
      // starts opening as it enters from the bottom, fully open by the upper third of the screen
      const p = calm() ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.92 - r.top - r.height / 2) / (innerHeight * 0.55)))
      drawCord(ctx, w, h, { knot, thick, length, flip, steps, caps, t: from + (to - from) * p })
    }
    const ask = () => { if (seen && !raf) raf = requestAnimationFrame(paint) }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; ask() }, { rootMargin: '120px' })
    io.observe(c)
    const ro = new ResizeObserver(ask); ro.observe(c)
    addEventListener('scroll', ask, { passive: true })
    return () => { io.disconnect(); ro.disconnect(); removeEventListener('scroll', ask); cancelAnimationFrame(raf) }
  }, [knot, thick, length, flip, from, to, steps, caps])
  return <canvas ref={ref} className={`cord ${className}`} aria-hidden />
}
