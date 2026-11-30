import { useEffect, useState } from 'react'
import { pickChip } from '../lib/pick'

const OPTIONS = ['Missed leads', 'Manual work', 'Billing', 'No clear numbers', 'Team confusion']
const KEY = 'cbm-notch'

export default function Notch() {
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [gone, setGone] = useState(() => { try { return !!sessionStorage.getItem(KEY) } catch { return true } })

  useEffect(() => {
    if (gone) return
    const t = window.setTimeout(() => setShown(true), 3500)
    const onScroll = () => { if (window.scrollY > window.innerHeight * 1.6) setShown(false) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.clearTimeout(t); window.removeEventListener('scroll', onScroll) }
  }, [gone])

  const dismiss = () => {
    setShown(false)
    try { sessionStorage.setItem(KEY, '1') } catch { /* private mode */ }
    window.setTimeout(() => setGone(true), 800)
  }

  const choose = (v: string) => {
    pickChip('problem', v, false)
    setDone(true)
    window.setTimeout(dismiss, 1800)
  }

  if (gone) return null
  return (
    <div className={`notch${shown ? ' is-in' : ''}${open ? ' is-open' : ''}`} role="dialog" aria-label="Quick question"
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => !done && setOpen(false)}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button type="button" className="notch__head" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          <span className="notch__dot" aria-hidden />
          What’s slowing your business down?
        </button>
        <button type="button" className="notch__x" onClick={dismiss} aria-label="Close" style={{ marginRight: 10 }}>✕</button>
      </div>
      <div className="notch__body">
        <div>
          {done
            ? <p className="notch__thanks" role="status">Thanks. We’ve added it to your form below.</p>
            : (
              <div className="notch__opts">
                {OPTIONS.map((o, i) => (
                  <button key={o} type="button" style={{ transitionDelay: `${i * 60}ms` }} onClick={() => choose(o)}>{o}</button>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  )
}
