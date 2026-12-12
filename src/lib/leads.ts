import { LEADS_ENDPOINT } from '../data/studio'
import { track } from './analytics'
import { attribution } from './attribution'

// Saves an answer set the moment someone continues, before they leave for WhatsApp or the calendar.
// Fire and forget: the form never waits for it and never fails because of it.
export function sendLead(kind: 'contact' | 'quote' | 'calculator' | 'call', data: Record<string, string>) {
  track('lead_' + kind)
  if (!LEADS_ENDPOINT) return
  const body = JSON.stringify({ kind, ...data, ...attribution(), page: location.pathname, at: new Date().toISOString() })
  try {
    // A plain POST with a text body: no preflight, and keepalive lets it finish if the page closes.
    fetch(LEADS_ENDPOINT, { method: 'POST', mode: 'no-cors', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body, keepalive: true })
      .catch(() => { try { navigator.sendBeacon?.(LEADS_ENDPOINT, new Blob([body], { type: 'text/plain' })) } catch { /* ignore */ } })
  } catch { /* ignore */ }
}
