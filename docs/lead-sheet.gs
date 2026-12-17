/**
 * CreatedByMohit backend (Google Apps Script, free, no Google Cloud console).
 *   - saves every website lead into the "Leads" sheet and emails you
 *   - shows only your REAL free call slots to the website
 *   - books a call: checks the slot, creates the calendar event (with a Google Meet link),
 *     emails the customer and you, and saves the row with its source
 *   - WhatsApp confirmations stay off until WA_TOKEN and WA_PHONE_ID are added in Project Settings > Script properties
 * Setup is in docs/lead-sheet.md. After any change here: Deploy > Manage deployments > pencil > New version > Deploy.
 */
const SHEET_NAME = 'Leads'
const NOTIFY_EMAIL = 'mohitpareekyo@gmail.com'
const COLUMNS = ['at', 'kind', 'name', 'contact', 'problem', 'business', 'business_name', 'budget', 'note', 'page', 'channel', 'source', 'medium', 'campaign', 'content', 'click_id', 'landing', 'first_channel', 'first_source', 'first_medium', 'first_campaign', 'first_landing', 'first_seen', 'phone', 'slot', 'meet']

// Booking rules. Change these to match your week.
const TZ = 'Asia/Kolkata'
const OFFSET = '+05:30'
const WORK_DAYS = [1, 2, 3, 4, 5, 6]   // Monday=1 ... Saturday=6, Sunday=7
const WORK_START = '11:00'
const WORK_END = '19:00'
const SLOT_MINUTES = 30
const DAYS_AHEAD = 14
const MIN_NOTICE_HOURS = 3
const MAX_BOOKINGS_PER_EMAIL_PER_DAY = 2

/* ---------- web entry points ---------- */

function doGet(e) {
  const p = (e && e.parameter) || {}
  try {
    if (p.action === 'slots') return json({ ok: true, tz: 'IST', days: availableDays() })
    if (p.action === 'book') return json(bookCall(p.payload))
  } catch (err) {
    logError('doGet ' + p.action + ': ' + err, p.payload || '')
    return json({ ok: false, error: 'Something went wrong on our side. Please try WhatsApp or email.' })
  }
  return ContentService.createTextOutput('ok')
}

// Plain lead rows (contact form, quote, calculator, calendar opens).
function doPost(e) {
  let raw = ''
  try {
    raw = e && e.parameter && e.parameter.payload ? e.parameter.payload : (e && e.postData ? e.postData.contents : '')
    const d = JSON.parse(raw)
    if (d.hp || d.website) return reply()
    saveRow(d)
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New website lead: ' + (d.name || d.kind || 'someone'), COLUMNS.map(c => c + ': ' + (d[c] || '')).join('\n'))
    } catch (mailErr) { logError('email: ' + mailErr, raw) }
  } catch (err) { logError(String(err), raw) }
  return reply()
}

/* ---------- availability ---------- */

function availableDays() {
  const cal = CalendarApp.getDefaultCalendar()
  const out = []
  const now = new Date()
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const day = new Date(now.getTime() + i * 86400000)
    const dateStr = Utilities.formatDate(day, TZ, 'yyyy-MM-dd')
    const dow = Number(Utilities.formatDate(day, TZ, 'u'))
    if (WORK_DAYS.indexOf(dow) < 0) continue
    const slots = freeSlots(cal, dateStr, now)
    if (slots.length) out.push({ date: dateStr, label: Utilities.formatDate(day, TZ, 'EEE, d MMM'), slots: slots })
  }
  return out
}

function slotTimes() {
  const [sh, sm] = WORK_START.split(':').map(Number)
  const [eh, em] = WORK_END.split(':').map(Number)
  const out = []
  for (let m = sh * 60 + sm; m + SLOT_MINUTES <= eh * 60 + em; m += SLOT_MINUTES) out.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60))
  return out
}

function freeSlots(cal, dateStr, now) {
  const dayStart = istDate(dateStr, '00:00')
  const dayEnd = new Date(dayStart.getTime() + 86400000)
  const busy = cal.getEvents(dayStart, dayEnd).filter(ev => !ev.isAllDayEvent())
  const earliest = new Date(now.getTime() + MIN_NOTICE_HOURS * 3600000)
  return slotTimes().filter(t => {
    const s = istDate(dateStr, t), e = new Date(s.getTime() + SLOT_MINUTES * 60000)
    if (s < earliest) return false
    return !busy.some(ev => ev.getStartTime() < e && ev.getEndTime() > s)
  })
}

/* ---------- booking ---------- */

function bookCall(payloadStr) {
  const d = JSON.parse(payloadStr || '{}')
  if (d.hp) return { ok: true, when: '', meet: '' }  // a bot: pretend it worked
  const name = String(d.name || '').trim(), email = String(d.email || '').trim().toLowerCase()
  if (name.length < 2) return { ok: false, error: 'Please enter your name.' }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date)) || slotTimes().indexOf(String(d.time)) < 0) return { ok: false, error: 'Please pick a time from the list.' }

  const cache = CacheService.getScriptCache(), key = 'bk_' + email
  const count = Number(cache.get(key) || 0)
  if (count >= MAX_BOOKINGS_PER_EMAIL_PER_DAY) return { ok: false, error: 'You already have bookings today. Please reply to your confirmation email to change them.' }

  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const cal = CalendarApp.getDefaultCalendar()
    const start = istDate(d.date, d.time), end = new Date(start.getTime() + SLOT_MINUTES * 60000)
    const dow = Number(Utilities.formatDate(start, TZ, 'u'))
    if (WORK_DAYS.indexOf(dow) < 0 || freeSlots(cal, d.date, new Date()).indexOf(d.time) < 0) {
      return { ok: false, taken: true, error: 'Sorry, that time was just taken. Please pick another.' }
    }
    const when = Utilities.formatDate(start, TZ, 'EEE, d MMM') + ', ' + d.time + ' IST'
    const title = 'Problem call: ' + name + (d.company ? ' (' + d.company + ')' : '')
    const desc = ['Name: ' + name, 'Email: ' + email, d.phone ? 'Phone: ' + d.phone : '', d.company ? 'Company: ' + d.company : '', 'What keeps going wrong: ' + (d.problem || ''), '', 'Came from: ' + [d.channel, d.source, d.campaign].filter(Boolean).join(' / ')].filter(Boolean).join('\n')
    const made = createEvent(start, end, title, desc, email)
    cache.put(key, String(count + 1), 21600)

    saveRow({ at: new Date().toISOString(), kind: 'booking', name: name, contact: email, problem: d.problem, business_name: d.company, phone: d.phone, slot: when, meet: made.meet, page: d.page, channel: d.channel, source: d.source, medium: d.medium, campaign: d.campaign, content: d.content, click_id: d.click_id, landing: d.landing, first_channel: d.first_channel, first_source: d.first_source, first_medium: d.first_medium, first_campaign: d.first_campaign, first_landing: d.first_landing, first_seen: d.first_seen })
    notify(name, email, d, when, made)
    return { ok: true, when: when, meet: made.meet }
  } finally { lock.releaseLock() }
}

function createEvent(start, end, title, desc, guestEmail) {
  try {
    if (typeof Calendar !== 'undefined' && Calendar.Events) {
      const ev = Calendar.Events.insert({
        summary: title, description: desc,
        start: { dateTime: start.toISOString(), timeZone: TZ }, end: { dateTime: end.toISOString(), timeZone: TZ },
        attendees: [{ email: guestEmail }],
        conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
        reminders: { useDefault: true }
      }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' })
      const meet = ev.hangoutLink || (ev.conferenceData && ev.conferenceData.entryPoints && ev.conferenceData.entryPoints[0] && ev.conferenceData.entryPoints[0].uri) || ''
      return { id: ev.id, meet: meet }
    }
  } catch (err) { logError('advanced calendar: ' + err, '') }
  // Fallback without a Meet link: the plain calendar service still invites the guest.
  const ev = CalendarApp.getDefaultCalendar().createEvent(title, start, end, { description: desc, guests: guestEmail, sendInvites: true })
  return { id: ev.getId(), meet: '' }
}

function notify(name, email, d, when, made) {
  const meetLine = made.meet ? 'Join: ' + made.meet : 'We will send the video link before the call.'
  try {
    MailApp.sendEmail({
      to: email, name: 'CreatedByMohit', replyTo: NOTIFY_EMAIL,
      subject: 'Your call with CreatedByMohit is booked: ' + when,
      body: 'Hi ' + name + ',\n\nYour 30-minute problem call is booked for ' + when + '.\n' + meetLine + '\n\nA calendar invite is on its way too. Please bring the problem in your own words. If you need to change the time, just reply to this email.\n\nCreatedByMohit'
    })
  } catch (err) { logError('customer email: ' + err, email) }
  try {
    MailApp.sendEmail(NOTIFY_EMAIL, 'New booking: ' + name + ', ' + when,
      ['Name: ' + name, 'Email: ' + email, d.phone ? 'Phone: ' + d.phone : '', d.company ? 'Company: ' + d.company : '', 'Problem: ' + (d.problem || ''), 'When: ' + when, meetLine, 'Came from: ' + [d.channel, d.source, d.campaign].filter(Boolean).join(' / ')].filter(Boolean).join('\n'))
  } catch (err) { logError('owner email: ' + err, email) }
  // WhatsApp confirmations: only when configured (see sendWhatsApp).
  try {
    if (d.phone) sendWhatsApp(String(d.phone).replace(/\D/g, ''), 'booking_confirmed', [name, when])
    const owner = PropertiesService.getScriptProperties().getProperty('WA_OWNER')
    if (owner) sendWhatsApp(owner, 'new_booking_alert', [name, when, d.company || '-'])
  } catch (err) { logError('whatsapp: ' + err, '') }
}

// Official WhatsApp Business Cloud API. Does nothing until WA_TOKEN and WA_PHONE_ID are set in Script properties.
// Message templates (booking_confirmed, new_booking_alert) must be created and approved in Meta Business Manager first.
function sendWhatsApp(toDigits, templateName, params) {
  const props = PropertiesService.getScriptProperties()
  const token = props.getProperty('WA_TOKEN'), phoneId = props.getProperty('WA_PHONE_ID')
  if (!token || !phoneId || !toDigits) return
  const res = UrlFetchApp.fetch('https://graph.facebook.com/v20.0/' + phoneId + '/messages', {
    method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true,
    payload: JSON.stringify({ messaging_product: 'whatsapp', to: toDigits, type: 'template', template: { name: templateName, language: { code: 'en' }, components: [{ type: 'body', parameters: params.map(t => ({ type: 'text', text: String(t) })) }] } })
  })
  if (res.getResponseCode() >= 300) logError('whatsapp ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300), toDigits)
}

/* ---------- helpers ---------- */

function saveRow(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME)
  const head = sh.getLastRow() ? sh.getRange(1, 1, 1, COLUMNS.length).getValues()[0] : []
  if (head.join('|') !== COLUMNS.join('|')) {
    if (sh.getLastRow() === 0) sh.appendRow(COLUMNS)
    else sh.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS])
  }
  d.at = d.at || new Date().toISOString()
  sh.appendRow(COLUMNS.map(c => String(d[c] || '').slice(0, 2000)))
}

function istDate(dateStr, timeStr) { return new Date(dateStr + 'T' + timeStr + ':00' + OFFSET) }
function pad(n) { return (n < 10 ? '0' : '') + n }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON) }
function reply() { return ContentService.createTextOutput('ok') }

// Anything that goes wrong is written to a tab called Errors, so nothing fails silently.
function logError(message, raw) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sh = ss.getSheetByName('Errors') || ss.insertSheet('Errors')
    sh.appendRow([new Date().toISOString(), message, String(raw).slice(0, 1500)])
  } catch (e) { /* nothing more we can do */ }
}

/* ---------- tests: pick one in the function list and press Run ---------- */

function testLead() {
  doPost({ postData: { contents: JSON.stringify({ kind: 'test', name: 'Test lead (ignore)', contact: 'test@example.com', problem: 'Checking the connection', channel: 'outreach', source: 'test', medium: 'outreach', campaign: 'sheet-check', page: '/' }) } })
}

// Shows in the log which slots the website would offer. Run it after you have deployed.
function testSlots() {
  const days = availableDays()
  console.log(days.length + ' days with free slots. First: ' + JSON.stringify(days[0]))
}
