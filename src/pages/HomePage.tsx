import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import Notch from '../components/Notch'
import MobileCTA from '../components/MobileCTA'
import { Hero, Lift, Kontent } from '../components/mj/Top'
import { Bento, Services, Steps } from '../components/mj/Middle'
import { Work, Pricing, Faq, Intake } from '../components/mj/Bottom'
import { EMAIL, SOCIALS } from '../data/studio'
import { lenis } from '../lib/lenis'
import '../home.css'

const TITLE = 'Mohit Pareek: I find what slows your business down and build the fix'
const DESC = 'Freelance designer and builder in Jaipur. Websites, tools and automations for businesses, from a 30-minute problem call to a working fix. Projects from ₹1 lakh.'
const URL = 'https://createdbymohit.com/'

const SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Person', '@id': `${URL}#mohit`, name: 'Mohit Pareek', jobTitle: 'Freelance designer and builder', url: URL, email: EMAIL, image: `${URL}mohit-pareek.jpg`, address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressCountry: 'IN' }, sameAs: SOCIALS.map(s => s.href) },
    { '@type': 'ProfessionalService', '@id': `${URL}#service`, name: 'CreatedByMohit', url: URL, founder: { '@id': `${URL}#mohit` }, areaServed: 'IN', priceRange: '₹1,00,000+', description: DESC },
  ],
}

export default function HomePage() {
  const { hash } = useLocation()

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv'))
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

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
        <link rel="canonical" href={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL} />
        <script type="application/ld+json">{JSON.stringify(SCHEMA)}</script>
      </Helmet>
      <Nav />
      <Notch />
      <Hero />
      <Lift>
        <Kontent />
        <Bento />
        <Services />
        <Steps />
        <Work />
        <Pricing />
        <Faq />
        <Intake />
        <Footer />
      </Lift>
      <MobileCTA />
    </main>
  )
}
