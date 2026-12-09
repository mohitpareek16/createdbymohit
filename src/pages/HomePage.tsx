import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import MobileCTA from '../components/MobileCTA'
import { Hero, Impact } from '../components/mj/Top'
import Brands from '../components/fx/Brands'
import Intro from '../components/fx/Intro'
import Cursor from '../components/fx/Cursor'
import Testimonials from '../components/mj/Testimonials'
import LazySection from '../components/LazySection'
import { lenis } from '../lib/lenis'
import { useReveal, useScrollBar, useSpotlight } from '../hooks/useMotion'
import '../home.css'

const TITLE = 'CreatedByMohit: we find the problem and build the fix'
const DESC = 'A professional team of designers and builders. We find what slows your business down and build the fix: websites, tools and automations. First call free.'

export default function HomePage() {
  const { hash } = useLocation()
  useReveal()
  useScrollBar()
  useSpotlight()

  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => { const el = document.querySelector<HTMLElement>(hash); if (el) lenis.scrollTo(el, { offset: -72 }) }, 150)
    return () => window.clearTimeout(t)
  }, [hash])

  // if a link pointed at a section that was still loading, aim again once the layout has settled
  useEffect(() => {
    let t = 0
    const again = () => {
      if (!window.location.hash) return
      window.clearTimeout(t)
      t = window.setTimeout(() => { const el = document.querySelector<HTMLElement>(window.location.hash); if (el) lenis.scrollTo(el, { offset: -72, immediate: true }) }, 250)
    }
    window.addEventListener('cbm:sections', again)
    return () => { window.removeEventListener('cbm:sections', again); window.clearTimeout(t) }
  }, [])

  return (
    <main>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href="https://createdbymohit.com/" />
      </Helmet>
      <div id="scrollbar" className="scrollbar" aria-hidden />
      <Intro />
      <Cursor />
      <Nav />
      <Hero />
      <Brands />
      <Impact />
      <Testimonials />
      <LazySection delay={1700} id="fix" load={() => import('../components/mj/Middle').then(m => ({ default: m.Bento }))} minHeight={720} />
      <LazySection delay={1920} id="calculator" load={() => import('../components/mj/Calculator')} minHeight={640} />
      <LazySection delay={2140} id="services" load={() => import('../components/mj/Middle').then(m => ({ default: m.Services }))} minHeight={640} />
      <LazySection delay={2360} id="how" load={() => import('../components/mj/Middle').then(m => ({ default: m.Steps }))} minHeight={720} />
      <LazySection delay={2580} id="work" load={() => import('../components/mj/Bottom').then(m => ({ default: m.Work }))} minHeight={800} />
      <LazySection delay={2800} id="pricing" load={() => import('../components/mj/Bottom').then(m => ({ default: m.Pricing }))} minHeight={720} />
      <LazySection delay={3020} id="insights" load={() => import('../components/mj/Insights')} minHeight={560} />
      <LazySection delay={3240} id="faq" load={() => import('../components/mj/Bottom').then(m => ({ default: m.Faq }))} minHeight={640} />
      <LazySection delay={3460} id="contact" load={() => import('../components/mj/Bottom').then(m => ({ default: m.Intake }))} minHeight={720} />
      <Footer />
      <MobileCTA />
    </main>
  )
}
