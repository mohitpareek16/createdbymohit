import { useEffect, useRef } from 'react'

// A soft ring that trails the pointer and grows over things you can press or drag.
// Only for mouse and trackpad; the system cursor stays visible.
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ring.current
    if (!el) return
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      const t = e.target as HTMLElement | null
      const drag = t?.closest('[data-cursor]') as HTMLElement | null
      const hot = t?.closest('a, button, [role="tab"], input, textarea, label')
      el.dataset.label = drag?.dataset.cursor ?? ''
      el.classList.toggle('is-hot', !!hot && !drag)
      el.classList.toggle('is-label', !!drag)
      el.style.opacity = '1'
    }
    const loop = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    const leave = () => { el.style.opacity = '0' }
    addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={ring} className="cur" aria-hidden />
}
