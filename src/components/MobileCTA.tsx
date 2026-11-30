import { useEffect, useState } from 'react'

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
      <a href="#contact" className="btn btn--primary" tabIndex={show ? 0 : -1}>Tell me your problem</a>
    </div>
  )
}
