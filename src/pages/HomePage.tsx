import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import Notch from '../components/Notch'
import MobileCTA from '../components/MobileCTA'
import { Hero, Impact } from '../components/mj/Top'
import Ribbon from '../components/fx/Ribbon'
import Intro from '../components/fx/Intro'
import Cursor from '../components/fx/Cursor'
import { Bento, Services, Steps } from '../components/mj/Middle'
import Calculator from '../components/mj/Calculator'
import Insights from '../components/mj/Insights'
import { Work, Pricing, Faq, Intake } from '../components/mj/Bottom'
import { lenis } from '../lib/lenis'
import { useReveal, useScrollBar, useSpotlight } from '../hooks/useMotion'
import '../home.css'

const TITLE = 'CreatedByMohit: we find what slows your business down and build the fix'
const DESC = 'A professional team of designers and builders who know today’s tools, and what to build and what not to. We find what slows your business down and build the fix: websites, tools and automations. Book a free 30-minute problem call. Projects from ₹1 lakh.'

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
      <Notch />
      <Hero />
      <Ribbon />
      <Impact />
      <Bento />
      <Calculator />
      <Services />
      <Steps />
      <Work />
      <Pricing />
      <Insights />
      <Faq />
      <Intake />
      <Footer />
      <MobileCTA />
    </main>
  )
}
