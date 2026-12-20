import { inject, track as vaTrack } from '@vercel/analytics'
import { ANALYTICS, CALENDAR_URL } from '../data/studio'
import { captureAttribution, attribution } from './attribution'
import { addStep, journey, visitorId } from './journey'

declare global { interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; clarity?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void } }

// Meta Pixel events (ViewContent, Lead, InitiateCheckout). Does nothing until ANALYTICS.metaPixel is set.
export function pixel(event: string, data: Record<string, string | number> = {}) {
  try { window.fbq?.('track', event, data) } catch { /* ignore */ }
}

// One call for every tracked action. Goes to whichever tools are switched on; does nothing otherwise.
export function track(name: string, props: Record<string, string | number> = {}) {
  const a = attribution()
  // every action joins the visitor's trail; GA4 gets the last steps as one line (100 characters is its limit)
  const where = props.where || props.placement
  const n = name === 'journey_page' ? 0 : addStep(`${name}${where ? ':' + where : ''}`)
  props = { ...props, visitor: visitorId(), step: n, trail: journey(6).slice(-100), channel: a.channel || 'direct', source: a.source || 'direct', campaign: a.campaign || '' }
  try { if (ANALYTICS.vercel) vaTrack(name, props) } catch { /* custom events need a paid Vercel plan; ignore */ }
  try { window.gtag?.('event', name, props) } catch { /* ignore */ }
  try { window.clarity?.('event', name) } catch { /* ignore */ }
}

function loadScript(src: string, onload?: () => void) {
  const s = document.createElement('script'); s.async = true; s.src = src
  if (onload) s.onload = onload
  document.head.appendChild(s)
}

export function initAnalytics() {
  captureAttribution()
  if (!import.meta.env.PROD) return
  if (ANALYTICS.vercel) inject({ mode: 'production' })

  if (ANALYTICS.ga4) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { (window.dataLayer as unknown[]).push(arguments) }
    window.gtag('js', new Date()); window.gtag('config', ANALYTICS.ga4, { anonymize_ip: true })
    const a = attribution(); if (a.first_channel) window.gtag('set', 'user_properties', { first_channel: a.first_channel, first_source: a.first_source, first_campaign: a.first_campaign })
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS.ga4}`)
  }
  if (ANALYTICS.metaPixel) {
    if (!window.fbq) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const f: any = function (...a: unknown[]) { if (f.callMethod) f.callMethod(...a); else f.queue.push(a) }
      f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []
      window.fbq = f
      loadScript('https://connect.facebook.net/en_US/fbevents.js')
    }
    window.fbq?.('init', ANALYTICS.metaPixel)
    window.fbq?.('track', 'PageView')
  }
  if (ANALYTICS.clarity) {
    loadScript(`https://www.clarity.ms/tag/${ANALYTICS.clarity}`)
  }

  // Track the clicks that matter without touching every button.
  document.addEventListener('click', e => {
    const a = (e.target as HTMLElement | null)?.closest('a')
    if (!a) return
    const href = a.getAttribute('href') || ''
    const where = a.closest('header') ? 'nav' : a.closest('footer') ? 'footer' : a.closest('section')?.id || 'page'
    if (href.startsWith('https://wa.me')) track('whatsapp_click', { where })
    else if (href.startsWith('mailto:')) track('email_click', { where })
    else if (href === '/booking' || (CALENDAR_URL && href === CALENDAR_URL)) track('book_call_click', { where })
  }, { capture: true })
}

/** Call on every page change: records the page in the trail and sends it as an event. */
let firstPage = true
export function trackPage(path: string) {
  const n = addStep(path)
  // the Pixel's own PageView covers the first load; later in-site page changes need one sent by hand
  if (!firstPage) pixel('PageView')
  firstPage = false
  track('journey_page', { page_path: path, step: n })
}
