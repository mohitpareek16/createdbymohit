import { lazy, Suspense } from 'react'
import { useEffect } from 'react'
import { trackPage } from './lib/analytics'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import ScrollToTop from './components/ScrollToTop'
import WhatsAppButton from './components/WhatsAppButton'
import PageWrapper from './components/PageWrapper'
import HomePage from './pages/HomePage'

const BlogList = lazy(() => import('./pages/BlogList'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const WebsiteCase = lazy(() => import('./pages/WebsiteCase'))
const WorkIndex = lazy(() => import('./pages/WorkIndex'))
const CallPage = lazy(() => import('./pages/CallPage'))
const ChecklistPage = lazy(() => import('./pages/ChecklistPage'))
const CaseCustomAdmin = lazy(() => import('./pages/CaseCustomAdmin'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const PrivacyPage = lazy(() => import('./pages/LegalPages').then(m => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import('./pages/LegalPages').then(m => ({ default: m.TermsPage })))
const RealEstate = lazy(() => import('./pages/RealEstate'))
const LinkBuilder = lazy(() => import('./pages/LinkBuilder'))
const Storyboard = lazy(() => import('./pages/Storyboard'))
const Learn = lazy(() => import('./pages/Learn'))
const NotFound = lazy(() => import('./pages/NotFound'))

function AnimatedRoutes() {
  const location = useLocation()
  useEffect(() => { trackPage(location.pathname) }, [location.pathname])
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />} key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<PageWrapper><HomePage /></PageWrapper>} />
          <Route path="/blog" element={<PageWrapper><BlogList /></PageWrapper>} />
          <Route path="/blog/:slug" element={<PageWrapper><BlogPost /></PageWrapper>} />
          <Route path="/booking" element={<PageWrapper><CallPage /></PageWrapper>} />
          <Route path="/checklist" element={<PageWrapper><ChecklistPage /></PageWrapper>} />
          <Route path="/case-study" element={<PageWrapper><CaseCustomAdmin /></PageWrapper>} />
          <Route path="/work" element={<PageWrapper><WorkIndex /></PageWrapper>} />
          <Route path="/work/site/:slug" element={<PageWrapper><WebsiteCase /></PageWrapper>} />
          <Route path="/work/:slug" element={<Navigate to="/work" replace />} />






          <Route path="/real-estate" element={<PageWrapper><RealEstate /></PageWrapper>} />
          <Route path="/links" element={<PageWrapper><LinkBuilder /></PageWrapper>} />
          <Route path="/storyboard" element={<PageWrapper><Storyboard /></PageWrapper>} />
          <Route path="/learn" element={<PageWrapper><Learn /></PageWrapper>} />
          <Route path="/about" element={<PageWrapper><AboutPage /></PageWrapper>} />
          <Route path="/privacy" element={<PageWrapper><PrivacyPage /></PageWrapper>} />
          <Route path="/terms" element={<PageWrapper><TermsPage /></PageWrapper>} />
          <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <ScrollToTop />
      <AnimatedRoutes />
      <WhatsAppButton />
    </>
  )
}
