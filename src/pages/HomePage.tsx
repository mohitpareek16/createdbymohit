import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import MobileCTA from '../components/MobileCTA'
import Hero from '../components/cord/Hero'
import Line from '../components/cord/Line'
import Testimonials from '../components/mj/Testimonials'
import { lenis } from '../lib/lenis'
import '../home.css'

const Rest = lazy(() => import('../components/cord/Rest').then(m => { window.setTimeout(() => window.dispatchEvent(new Event('cbm:sections')), 80); return m }))

const TITLE = 'CreatedByMohit: we find the problem and build the fix'
const DESC = 'A professional team of designers and builders. We find what slows your business down and build the fix: websites, tools and automations. First call free.'

export default function HomePage() {
  const { hash } = useLocation()

  // go to the linked section, and aim again once the rest of the page has loaded
  useEffect(() => {
    if (!hash) return
    const aim = () => { const el = document.getElementById(hash.slice(1)); if (el) { lenis.resize(); lenis.scrollTo(el) } }
    const ts = [150, 700, 1500].map(ms => window.setTimeout(aim, ms))
    // once the visitor moves the page themselves, leave them alone
    const stop = () => ts.forEach(t => window.clearTimeout(t))
    window.addEventListener('wheel', stop, { passive: true, once: true }); window.addEventListener('touchstart', stop, { passive: true, once: true })
    window.addEventListener('cbm:sections', aim)
    return () => { stop(); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); window.removeEventListener('cbm:sections', aim) }
  }, [hash])

  return (
    <main className="uhome">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href="https://createdbymohit.com/" />
      </Helmet>
      <Nav />
      <Hero />
      <Line />
      <Testimonials />
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><Rest /></Suspense>
      <Footer />
      <MobileCTA />
    </main>
  )
}
