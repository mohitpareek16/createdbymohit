import { useEffect, useRef } from 'react'

const RAMP = ' .:-=+*#%@'

export default function AsciiWord({ word = 'mohit' }: { word?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cells: { x: number; y: number; v: number }[] = []
    let cell = 9, w = 0, h = 0, raf = 0, visible = false
    const mouse = { x: -9999, y: -9999 }
    let colors = { mut: '#7F8B7E', acc: '#4ADE80', line: '#1F2A23' }

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      colors = { mut: cs.getPropertyValue('--mut').trim(), acc: cs.getPropertyValue('--acc-text').trim(), line: cs.getPropertyValue('--line2').trim() }
    }

    const layout = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cell = w < 600 ? 6 : 9
      const cols = Math.floor(w / cell), rows = Math.floor(h / cell)
      const off = document.createElement('canvas')
      off.width = cols; off.height = rows
      const o = off.getContext('2d')!
      o.fillStyle = '#000'; o.fillRect(0, 0, cols, rows)
      o.fillStyle = '#fff'
      let size = rows * 1.15
      o.font = `700 ${size}px Geist, system-ui, sans-serif`
      const mw = o.measureText(word).width
      if (mw > cols * 0.96) { size *= (cols * 0.96) / mw; o.font = `700 ${size}px Geist, system-ui, sans-serif` }
      o.textBaseline = 'alphabetic'
      o.fillText(word, (cols - o.measureText(word).width) / 2, rows * 0.82)
      const data = o.getImageData(0, 0, cols, rows).data
      cells = []
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const v = data[(y * cols + x) * 4] / 255
        if (v > 0.05) cells.push({ x: x * cell, y: y * cell, v })
      }
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.font = `${cell + 2}px ui-monospace, monospace`
      ctx.textBaseline = 'top'
      for (const c of cells) {
        const d = Math.hypot(c.x - mouse.x, c.y - mouse.y)
        let k = c.v
        let hot = false
        if (!reduce && d < 220) { k = Math.min(1, k * (0.55 + 0.45 * (1 + Math.cos(d / 18 - t * 6)) / 2) + (1 - d / 220) * 0.5); hot = d < 140 }
        const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(k * (RAMP.length - 1)))]
        ctx.fillStyle = hot ? colors.acc : colors.mut
        ctx.fillText(ch, c.x, c.y)
      }
    }

    const loop = (ms: number) => { if (!visible) return; draw(ms / 1000); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) { if (reduce) draw(0); else raf = requestAnimationFrame(loop) }
    })
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999 }
    const onResize = () => { layout(); if (reduce) draw(0) }
    const onTheme = () => { readColors(); if (reduce) draw(0) }

    readColors()
    document.fonts?.ready.then(() => { layout(); if (reduce) draw(0) })
    layout()
    io.observe(canvas)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize)
    window.addEventListener('cbm:theme', onTheme)
    return () => {
      cancelAnimationFrame(raf); io.disconnect()
      canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize); window.removeEventListener('cbm:theme', onTheme)
    }
  }, [word])

  return <canvas ref={ref} className="mj-ascii" aria-hidden />
}
