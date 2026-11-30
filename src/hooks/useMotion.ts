import { useEffect } from 'react'

// Elements that fade and rise into place as they scroll into view.
const REVEAL = [
  '.sec-head > *', '.impact__grid > div > *', '.points li', '.facts2 > div',
  '.svc li', '.step', '.wk__item', '.faqi', '.calc__inputs fieldset', '.calc__out',
  '.deck', '.book__call', '.intake', '.pricing > *', '.insights li', '.clients__h',
].join(',')

export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const els = Array.from(document.querySelectorAll<HTMLElement>(REVEAL))
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    els.forEach(el => {
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.matches(REVEAL)) : []
      el.style.setProperty('--rd', `${Math.min(Math.max(sibs.indexOf(el), 0), 6) * 70}ms`)
      el.classList.add('rv')
      io.observe(el)
    })
    return () => { io.disconnect(); els.forEach(el => el.classList.remove('rv', 'in')) }
  }, [])
}

// Soft light that follows the pointer across glass panels.
export function useSpotlight() {
  useEffect(() => {
    const SEL = '.layer.is-front, .calc__out, .step, .intake, .flow, .stem'
    const on = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(SEL)
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    addEventListener('pointermove', on, { passive: true })
    return () => removeEventListener('pointermove', on)
  }, [])
}

// Thin bar at the top of the page showing how far down you are.
export function useScrollBar() {
  useEffect(() => {
    const bar = document.getElementById('scrollbar')
    if (!bar) return
    let raf = 0
    const update = () => {
      raf = 0
      const h = document.documentElement.scrollHeight - innerHeight
      bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    addEventListener('scroll', on, { passive: true }); update()
    return () => { removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf) }
  }, [])
}
