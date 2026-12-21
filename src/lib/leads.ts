import { LEADS_ENDPOINT } from '../data/studio'
import { track } from './analytics'
import { attribution } from './attribution'
import { journey, visitorId } from './journey'
import { postToSheet } from './events'

// Saves an answer set the moment someone continues, before they leave for WhatsApp or the calendar.
// Fire and forget: the form never waits for it and never fails because of it.
export function sendLead(kind: 'contact' | 'quote' | 'calculator' | 'call' | 'calendar' | 'course' | 'course_reminder', data: Record<string, string>) {
  track('lead_' + kind)
  if (!LEADS_ENDPOINT) return
  const body = JSON.stringify({ kind, ...data, ...attribution(), visitor: visitorId(), journey: journey(30), page: location.pathname, at: new Date().toISOString() })
  postToSheet(body)
}
