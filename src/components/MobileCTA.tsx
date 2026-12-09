import { useEffect, useState } from 'react'
import { whatsappLink } from '../data/studio'

// Phones only: one bar with both actions, shown after the first screen. Replaces the two separate floating buttons.
export default function MobileCTA() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let contactOn = false
    const el = document.getElementById('contact')
    const io = el ? new IntersectionObserver(([e]) => { contactOn = e.isIntersecting; update() }) : null
    const update = () => setShow(window.scrollY > window.innerHeight * 0.9 && !contactOn)
    if (el && io) io.observe(el)
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => { window.removeEventListener('scroll', update); io?.disconnect() }
  }, [])
  return (
    <div className={`mcta${show ? ' is-in' : ''}`} aria-hidden={!show}>
      <a href="#contact" className="mcta__main" tabIndex={show ? 0 : -1}>Tell us your problem</a>
      <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="mcta__wa" aria-label="Chat on WhatsApp" tabIndex={show ? 0 : -1}>
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M16 3.5c7 0 12.5 5.4 12.5 12.4S23 28.4 16 28.4c-2.2 0-4.3-.6-6.1-1.6L4 28.4l1.6-5.6A12.3 12.3 0 0 1 3.5 16C3.5 9 9 3.5 16 3.5Z" /><path d="M11.8 10.6c-.9.8-1.1 2.1-.4 3.8 1.2 2.6 3.6 5.1 6.3 6.3 1.8.8 3.1.4 3.7-.8l.2-1.2-2.6-1.2-1.2 1.2c-1.8-.8-3.6-2.6-4.4-4.4l1-1.2-1-2.6Z" fill="currentColor" stroke="none" /></svg>
      </a>
    </div>
  )
}
