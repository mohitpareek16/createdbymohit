import { LEADS_ENDPOINT } from '../data/studio'
import { attribution } from './attribution'
import { journey, visitorId } from './journey'

// Posts one JSON payload to the Google Sheet script through a hidden form (works even as the page unloads).
export function postToSheet(body: string) {
  if (!LEADS_ENDPOINT) return
  try {
    const id = 'cbm-lead-frame'
    let frame = document.getElementById(id) as HTMLIFrameElement | null
    if (!frame) {
      frame = document.createElement('iframe')
      frame.id = id; frame.name = id; frame.title = 'Lead sender'; frame.tabIndex = -1
      frame.setAttribute('aria-hidden', 'true'); frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden'
      document.body.appendChild(frame)
    }
    const form = document.createElement('form')
    form.method = 'POST'; form.action = LEADS_ENDPOINT; form.target = id; form.style.display = 'none'
    const input = document.createElement('input')
    input.type = 'hidden'; input.name = 'payload'; input.value = body
    form.appendChild(input); document.body.appendChild(form)
    form.submit()
    window.setTimeout(() => form.remove(), 3000)
  } catch { /* ignore */ }
}

// Visit and click rows for the "Events" tab: one row per new visit, one per key click.
// This is what the UTM report is built from.
export function logEvent(kind: 'visit' | 'cta', label = '') {
  if (!import.meta.env.PROD) return
  const body = JSON.stringify({
    kind, label, ...attribution(), visitor: visitorId(), journey: journey(12),
    page: location.pathname, referrer: document.referrer.slice(0, 200), at: new Date().toISOString(),
  })
  postToSheet(body)
}

const KEY_CLICKS = ['reserve_open', 'home_course_click', 'course_checkout', 'book_call_click', 'whatsapp_click']
export const isKeyClick = (name: string) => KEY_CLICKS.includes(name)

export function logVisitOnce() {
  try {
    if (sessionStorage.getItem('cbm-visit-logged')) return
    sessionStorage.setItem('cbm-visit-logged', '1')
  } catch { /* storage blocked: log anyway */ }
  logEvent('visit', location.pathname)
}
