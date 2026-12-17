import { LEADS_ENDPOINT } from '../data/studio'
import { attribution } from './attribution'
import { track } from './analytics'

export interface SlotDay { date: string; label: string; slots: string[] }
export interface BookingInput { name: string; email: string; phone: string; company: string; problem: string; date: string; time: string; hp: string }
export type BookingResult = { ok: true; when: string; meet: string } | { ok: false; error: string; taken?: boolean }

export const backendReady = Boolean(LEADS_ENDPOINT)

// Both calls are plain GET requests to our Google Apps Script: it answers with JSON the page can read.
export async function fetchSlots(): Promise<SlotDay[]> {
  const res = await fetch(`${LEADS_ENDPOINT}?action=slots`, { cache: 'no-store' })
  const data = await res.json()
  if (!data.ok) throw new Error('no slots')
  return data.days as SlotDay[]
}

export async function bookCall(input: BookingInput): Promise<BookingResult> {
  const payload = JSON.stringify({ ...input, ...attribution(), page: location.pathname })
  try {
    const res = await fetch(`${LEADS_ENDPOINT}?action=book&payload=${encodeURIComponent(payload)}`, { cache: 'no-store' })
    const data = await res.json()
    if (data.ok) track('booking_confirmed')
    return data as BookingResult
  } catch {
    return { ok: false, error: 'We could not reach the booking system. Please try again, or message us on WhatsApp.' }
  }
}
