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
const COLUMNS = ['at', 'kind', 'name', 'contact', 'problem', 'business', 'business_name', 'budget', 'note', 'page', 'channel', 'source', 'medium', 'campaign', 'content', 'click_id', 'landing', 'first_channel', 'first_source', 'first_medium', 'first_campaign', 'first_landing', 'first_seen', 'phone', 'slot', 'meet', 'follow_up', 'visitor', 'journey']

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
  if (e && e.parameter && e.parameter.source === 'tagmango') return handlePaid(e)
  try {
    raw = e && e.parameter && e.parameter.payload ? e.parameter.payload : (e && e.postData ? e.postData.contents : '')
    const d = JSON.parse(raw)
    if (d.hp || d.website) return reply()
    if (d.kind === 'visit' || d.kind === 'cta') { saveEvent(d); return reply() }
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


/* ---------- course: payments and follow-ups ---------- */
// Script properties used here (Project Settings > Script properties):
//   WEBHOOK_KEY   a long random word. Put it in the webhook address: ...exec?source=tagmango&key=THAT_WORD
//   CHECKOUT_URL  your TagMango checkout link (used in the follow-up)
//   CHANNEL_URL   your WhatsApp Channel invite link (sent to buyers only)
//   FOLLOW_UP_EMAIL  set to off if TagMango's own drop-off reminder email is on (so nobody gets two emails)
//   WA_TOKEN, WA_PHONE_ID  optional, for automatic WhatsApp (templates: course_welcome, course_followup)
const PAID_SHEET = 'Paid Buyers'
const COURSE_NAME = 'The 3-System Client Acquisition Blueprint'
const FOLLOW_UP_AFTER_MIN = 20     // wait this long after someone clicks Reserve before following up
const FOLLOW_UP_WINDOW_HOURS = 24  // and stop after this long

function prop(k) { return PropertiesService.getScriptProperties().getProperty(k) || '' }
function last10(v) { return String(v || '').replace(/\D/g, '').slice(-10) }

// Finds the first value whose key matches, anywhere inside the webhook JSON.
function dig(o, re, depth) {
  depth = depth || 0
  if (!o || typeof o !== 'object' || depth > 6) return ''
  for (const k in o) {
    const v = o[k]
    if (re.test(k) && (typeof v === 'string' || typeof v === 'number') && String(v).trim()) return String(v).trim()
  }
  for (const k in o) { const r = dig(o[k], re, depth + 1); if (r) return r }
  return ''
}

// TagMango (or any tool) calls this when someone pays: .../exec?source=tagmango&key=WEBHOOK_KEY
function handlePaid(e) {
  let raw = ''
  try {
    const key = prop('WEBHOOK_KEY')
    if (!key || e.parameter.key !== key) { logError('paid webhook: wrong or missing key', ''); return reply() }
    raw = e.postData ? e.postData.contents : JSON.stringify(e.parameter)
    let body = {}
    try { body = JSON.parse(raw) } catch (x) { body = e.parameter || {} }
    const email = dig(body, /e-?mail/i).toLowerCase()
    const phone = dig(body, /phone|mobile|whatsapp|contact/i)
    const name = dig(body, /^(full_?)?name$|first_?name|customer_?name|buyer_?name/i) || dig(body, /name/i)
    const amount = dig(body, /amount|price|total/i)
    const status = dig(body, /status|event|type/i)
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sh = ss.getSheetByName(PAID_SHEET) || ss.insertSheet(PAID_SHEET)
    if (sh.getLastRow() === 0) sh.appendRow(['at', 'name', 'email', 'phone', 'amount', 'status', 'raw'])
    sh.appendRow([new Date().toISOString(), name, email, phone, amount, status, raw].map(v => cell(v, 1500)))
    welcomeBuyer(name, email, phone)
  } catch (err) { logError('paid webhook: ' + err, raw) }
  return reply()
}

function welcomeBuyer(name, email, phone) {
  const channel = prop('CHANNEL_URL')
  if (email) {
    try {
      MailApp.sendEmail({
        to: email, name: 'CreatedByMohit', replyTo: NOTIFY_EMAIL,
        subject: 'You are in: ' + COURSE_NAME,
        body: 'Hi ' + (name || 'there') + ',\n\nYour seat for ' + COURSE_NAME + ' is confirmed. Thank you!\n\n' +
          (channel ? 'Join the private WhatsApp channel for updates and the launch: ' + channel + '\n\n' : '') +
          'The course opens as soon as 50 students have joined. We will email you the moment it does.\n\nQuestions? Just reply to this email.\n\nMohit'
      })
    } catch (err) { logError('welcome email: ' + err, email) }
  }
  try { if (phone && channel) sendWhatsApp(String(phone).replace(/\D/g, ''), 'course_welcome', [name || 'there', channel]) } catch (err) { logError('welcome whatsapp: ' + err, '') }
  try { MailApp.sendEmail(NOTIFY_EMAIL, 'New course buyer: ' + (name || email || phone), 'Name: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone) } catch (err) { /* ignore */ }
}

// Runs every 15 minutes (see installFollowUpTrigger). Follows up people who clicked Reserve and did not pay.
function followUpAbandoned() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  const sh = ss.getSheetByName(SHEET_NAME)
  if (!sh || sh.getLastRow() < 2) return
  openTab(SHEET_NAME, COLUMNS)
  const head = COLUMNS
  const col = n => head.indexOf(n)
  const rows = sh.getDataRange().getValues()
  const paid = ss.getSheetByName(PAID_SHEET)
  const paidEmails = {}, paidPhones = {}
  if (paid && paid.getLastRow() > 1) paid.getDataRange().getValues().slice(1).forEach(r => { if (r[2]) paidEmails[String(r[2]).toLowerCase()] = 1; if (r[3]) paidPhones[last10(r[3])] = 1 })
  const now = Date.now(), checkout = prop('CHECKOUT_URL')
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i]
    if (r[col('kind')] !== 'course' || r[col('follow_up')]) continue
    const ageMin = (now - new Date(r[col('at')]).getTime()) / 60000
    if (!(ageMin >= FOLLOW_UP_AFTER_MIN && ageMin <= FOLLOW_UP_WINDOW_HOURS * 60)) continue
    const email = String(r[col('contact')] || '').toLowerCase(), phone = r[col('phone')], name = r[col('name')]
    const bought = paidEmails[email] || (phone && paidPhones[last10(phone)])
    sh.getRange(i + 1, col('follow_up') + 1).setValue(bought ? 'paid' : 'sent ' + new Date().toISOString())
    if (bought) continue
    try {
      if (email && prop('FOLLOW_UP_EMAIL') !== 'off') MailApp.sendEmail({ to: email, name: 'CreatedByMohit', replyTo: NOTIFY_EMAIL, subject: 'Did the payment go through?',
        body: 'Hi ' + (name || 'there') + ',\n\nI saw you were checking out ' + COURSE_NAME + '. Did the payment glitch, or do you have a question before you lock in your seat?\n\n' +
          (checkout ? 'Your checkout link: ' + checkout + '\n\n' : '') + 'Just reply to this email and I will help.\n\nMohit' })
    } catch (err) { logError('follow-up email: ' + err, email) }
    try { if (phone && checkout) sendWhatsApp(String(phone).replace(/\D/g, ''), 'course_followup', [name || 'there', checkout]) } catch (err) { logError('follow-up whatsapp: ' + err, '') }
  }
}

// Run this once from the editor to start the 15-minute follow-up check.
function installFollowUpTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'followUpAbandoned').forEach(t => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('followUpAbandoned').timeBased().everyMinutes(15).create()
}

// Test from the editor: pretends TagMango reported a payment (set WEBHOOK_KEY first).
function testPaid() {
  handlePaid({ parameter: { source: 'tagmango', key: prop('WEBHOOK_KEY') }, postData: { contents: JSON.stringify({ event: 'order.paid', data: { customer: { name: 'Test Buyer', email: 'test@example.com', phone: '+919876543210' }, amount: 299 } }) } })
}

/* ---------- helpers ---------- */

// Opens a tab, makes it wide enough and keeps its header row right.
function openTab(name, columns) {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  const sh = ss.getSheetByName(name) || ss.insertSheet(name)
  if (sh.getMaxColumns() < columns.length) sh.insertColumnsAfter(sh.getMaxColumns(), columns.length - sh.getMaxColumns())
  const head = sh.getRange(1, 1, 1, columns.length)
  if (head.getValues()[0].join('|') !== columns.join('|')) head.setValues([columns])
  return sh
}

// Text typed by visitors is stored as plain text, so nothing they send can run as a sheet formula.
function cell(v, max) {
  const t = String(v === undefined || v === null ? '' : v).slice(0, max)
  return /^[=+\-@]/.test(t) ? "'" + t : t
}

function saveRow(d) {
  const sh = openTab(SHEET_NAME, COLUMNS)
  d.at = d.at || new Date().toISOString()
  sh.appendRow(COLUMNS.map(c => cell(d[c], 2000)))
}

// Visits and key clicks go to their own "Events" tab, for the UTM report. No email for these.
const EVENT_COLUMNS = ['at', 'kind', 'label', 'visitor', 'channel', 'source', 'medium', 'campaign', 'content', 'click_id', 'landing', 'page', 'referrer', 'first_channel', 'first_source', 'first_campaign', 'journey']
function saveEvent(d) {
  const sh = openTab('Events', EVENT_COLUMNS)
  d.at = d.at || new Date().toISOString()
  sh.appendRow(EVENT_COLUMNS.map(c => cell(d[c], 1000)))
}

// An older script saved visits and clicks as leads. This moves those rows to the Events tab. Real leads stay.
function moveEventsOutOfLeads() {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const sh = openTab(SHEET_NAME, COLUMNS)
    const rows = sh.getDataRange().getValues(), head = rows[0], kind = head.indexOf('kind')
    const move = []
    for (let i = 1; i < rows.length; i++) if (rows[i][kind] === 'visit' || rows[i][kind] === 'cta') move.push(i)
    move.forEach(i => { const d = {}; head.forEach((h, c) => { d[h] = rows[i][c] }); saveEvent(d) })
    move.reverse().forEach(i => sh.deleteRow(i + 1))
    console.log('Moved ' + move.length + ' visit and click rows to Events')
  } finally { lock.releaseLock() }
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
    sh.appendRow([new Date().toISOString(), message, raw].map(v => cell(v, 1500)))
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

/* ---------- UTM report ---------- */
// Run once (Run > buildUtmReport). Creates a "UTM Report" tab that updates by itself from the Events and Leads tabs.
function buildUtmReport() {
  moveEventsOutOfLeads()
  openTab('Events', EVENT_COLUMNS)
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  const sh = ss.getSheetByName('UTM Report') || ss.insertSheet('UTM Report', 0)
  sh.clear()
  const L = "'" + SHEET_NAME + "'"
  const blocks = [
    ['A', 'Visits by channel', "=QUERY(Events!A:Q,\"select E, count(A) where B='visit' and E is not null group by E order by count(A) desc label E 'Channel', count(A) 'Visits'\",1)"],
    ['D', 'Visits by source, campaign and content', "=QUERY(Events!A:Q,\"select F, H, I, count(A) where B='visit' and F is not null group by F, H, I order by count(A) desc label F 'Source', H 'Campaign', I 'Content', count(A) 'Visits'\",1)"],
    ['I', 'Key clicks (reserve, course, calls, WhatsApp)', "=QUERY(Events!A:Q,\"select F, H, I, C, count(A) where B='cta' and F is not null group by F, H, I, C order by count(A) desc label F 'Source', H 'Campaign', I 'Content', C 'Click', count(A) 'Clicks'\",1)"],
    ['O', 'Leads by source and campaign', "=QUERY(" + L + "!A:N,\"select L, N, B, count(A) where B is not null and B <> 'kind' group by L, N, B order by count(A) desc label L 'Source', N 'Campaign', B 'Type', count(A) 'Leads'\",1)"],
    ['T', 'Landing pages of visits', "=QUERY(Events!A:Q,\"select K, count(A) where B='visit' and K is not null group by K order by count(A) desc label K 'Landing page', count(A) 'Visits'\",1)"],
  ]
  blocks.forEach(b => {
    sh.getRange(b[0] + '1').setValue(b[1]).setFontWeight('bold').setFontSize(12)
    sh.getRange(b[0] + '3').setFormula(b[2])
  })
  sh.setFrozenRows(1)
  sh.autoResizeColumns(1, 24)
}
