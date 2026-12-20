import { LEADS_ENDPOINT } from '../data/studio'
import { track } from './analytics'
import { attribution } from './attribution'
import { journey, visitorId } from './journey'

// Saves an answer set the moment someone continues, before they leave for WhatsApp or the calendar.
// Fire and forget: the form never waits for it and never fails because of it.
export function sendLead(kind: 'contact' | 'quote' | 'calculator' | 'call' | 'calendar' | 'course' | 'course_reminder', data: Record<string, string>) {
  track('lead_' + kind)
  if (!LEADS_ENDPOINT) return
  const body = JSON.stringify({ kind, ...data, ...attribution(), visitor: visitorId(), journey: journey(30), page: location.pathname, at: new Date().toISOString() })
  try {
    // The classic reliable way to reach a Google Apps Script web app: a hidden form posted into a hidden frame.
    // No CORS rules apply, nothing is read back, and it works even if the visitor leaves the page.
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
