import { inject, track as vaTrack } from '@vercel/analytics'
import { ANALYTICS, CALENDAR_URL } from '../data/studio'

declare global { interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; clarity?: (...a: unknown[]) => void } }

// One call for every tracked action. Goes to whichever tools are switched on; does nothing otherwise.
export function track(name: string, props: Record<string, string | number> = {}) {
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
  if (!import.meta.env.PROD) return
  if (ANALYTICS.vercel) inject({ mode: 'production' })

  if (ANALYTICS.ga4) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { (window.dataLayer as unknown[]).push(arguments) }
    window.gtag('js', new Date()); window.gtag('config', ANALYTICS.ga4, { anonymize_ip: true })
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS.ga4}`)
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
