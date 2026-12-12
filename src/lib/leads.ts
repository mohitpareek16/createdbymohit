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
    if (navigator.sendBeacon?.(LEADS_ENDPOINT, new Blob([body], { type: 'text/plain' }))) return
    fetch(LEADS_ENDPOINT, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {})
  } catch { /* ignore */ }
}
