/**
 * Saves website leads into a Google Sheet and emails you. Free, no Google Cloud needed.
 * Setup is in docs/lead-sheet.md.
 */
const SHEET_NAME = 'Leads'
const NOTIFY_EMAIL = 'mohitpareekyo@gmail.com'
const COLUMNS = ['at', 'kind', 'name', 'contact', 'problem', 'business', 'business_name', 'budget', 'note', 'page', 'channel', 'source', 'medium', 'campaign', 'content', 'click_id', 'landing', 'first_channel', 'first_source', 'first_medium', 'first_campaign', 'first_landing', 'first_seen']

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents)
    if (d.website) return reply() // hidden field filled in: a bot
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME)
    if (sh.getLastRow() === 0) sh.appendRow(COLUMNS)
    sh.appendRow(COLUMNS.map(c => String(d[c] || '').slice(0, 2000)))
    MailApp.sendEmail(NOTIFY_EMAIL, 'New website lead: ' + (d.name || d.kind || 'someone'), COLUMNS.map(c => c + ': ' + (d[c] || '')).join('\n'))
  } catch (err) { /* never show errors to visitors */ }
  return reply()
}

function reply() { return ContentService.createTextOutput('ok') }

// Run this from the editor to test: pick testLead in the function list, press Run.
// It saves one fake row and sends one email, exactly like a real form would.
function testLead() {
  doPost({ postData: { contents: JSON.stringify({ kind: 'test', name: 'Test lead (ignore)', contact: 'test@example.com', problem: 'Checking the connection', channel: 'outreach', source: 'test', medium: 'outreach', campaign: 'sheet-check', page: '/' }) } })
}
