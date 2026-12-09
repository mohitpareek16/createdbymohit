import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'

// Loads a below-the-fold section's code only when the visitor scrolls near it.
// The placeholder keeps the section's id and height, so menu links and anchors still land in the right place.
export default function LazySection({ id, load, minHeight = 640, delay = 1800 }: { id: string; load: () => Promise<{ default: ComponentType }>; minHeight?: number; delay?: number }) {
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const Comp = useMemo(() => lazy(load), []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '1100px 0px' })
    io.observe(el)
    // a link to this section while it is still a placeholder: load it right away
    const hashNow = () => { if (location.hash === `#${id}`) setOn(true) }
    hashNow(); window.addEventListener('hashchange', hashNow)
    // the visitor has had the first screen; load the rest quietly so menu jumps land correctly
    const idle = window.setTimeout(() => setOn(true), delay)
    return () => { io.disconnect(); window.clearTimeout(idle); window.removeEventListener('hashchange', hashNow) }
  }, [id, delay])

  useEffect(() => { if (on) window.setTimeout(() => window.dispatchEvent(new Event('cbm:sections')), 60) }, [on])

  if (!on) return <div ref={ref} id={id} style={{ minHeight }} aria-hidden />
  return <Suspense fallback={<div id={id} style={{ minHeight }} aria-hidden />}><Comp /></Suspense>
}
