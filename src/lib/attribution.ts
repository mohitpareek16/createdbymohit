// Remembers where a visitor came from, so every lead and tracked click carries its source.
// First touch (what brought them) is kept for 90 days; last touch (this visit) for the session.
// Tagged links (utm_source, utm_medium, utm_campaign) win; otherwise the referrer is used.

export type Touch = { channel: string; source: string; medium: string; campaign: string; content: string; term: string; click_id: string; referrer: string; landing: string; at: string }
const FT = 'cbm-first-touch', LT = 'cbm-last-touch', DAYS = 90

const SEARCH = ['google.', 'bing.com', 'duckduckgo.com', 'yahoo.', 'ecosia.org', 'baidu.com', 'yandex.', 'search.brave.com']
const SOCIAL: Record<string, string> = { 'instagram.com': 'instagram', 'l.instagram.com': 'instagram', 'linkedin.com': 'linkedin', 'lnkd.in': 'linkedin', 'youtube.com': 'youtube', 'youtu.be': 'youtube', 'facebook.com': 'facebook', 'l.facebook.com': 'facebook', 'fb.com': 'facebook', 'x.com': 'x', 't.co': 'x', 'twitter.com': 'x', 'threads.net': 'threads', 'threads.com': 'threads', 'reddit.com': 'reddit', 'whatsapp.com': 'whatsapp', 'wa.me': 'whatsapp', 'pinterest.com': 'pinterest' }
const PAID = ['cpc', 'ppc', 'paid', 'paidsocial', 'paid_social', 'display', 'ads']

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } }

export function classify(): Touch {
  const q = new URLSearchParams(location.search)
  const get = (k: string) => (q.get(k) || '').toLowerCase().slice(0, 120)
  const ref = document.referrer && host(document.referrer) !== host(location.href) ? host(document.referrer) : ''
  let source = get('utm_source'), medium = get('utm_medium'), channel = ''
  const click_id = q.get('gclid') ? 'gclid' : q.get('fbclid') ? 'fbclid' : q.get('msclkid') ? 'msclkid' : ''
  if (!source && ref) {
    const social = Object.keys(SOCIAL).find(d => ref === d || ref.endsWith('.' + d))
    source = social ? SOCIAL[social] : SEARCH.some(s => ref.includes(s)) ? ref.split('.').slice(-2, -1)[0] || ref : ref
    medium = social ? 'social' : SEARCH.some(s => ref.includes(s)) ? 'organic' : 'referral'
  }
  if (click_id && (!medium || medium === 'organic')) medium = 'cpc'
  if (medium === 'outreach') channel = 'outreach'
  else if (PAID.includes(medium) || click_id) channel = 'paid'
  else if (medium === 'organic') channel = 'organic search'
  else if (medium === 'social' || SOCIAL[source]) channel = 'social'
  else if (medium === 'email') channel = 'email'
  else if (medium === 'referral' || ref) channel = 'referral'
  else channel = 'direct'
  return { channel, source: source || (ref ? ref : 'direct'), medium: medium || (ref ? 'referral' : 'none'), campaign: get('utm_campaign'), content: get('utm_content'), term: get('utm_term'), click_id, referrer: ref, landing: location.pathname, at: new Date().toISOString() }
}

const read = (s: Storage, k: string): Touch | null => { try { const v = s.getItem(k); return v ? JSON.parse(v) : null } catch { return null } }
const write = (s: Storage, k: string, v: Touch) => { try { s.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

// Call once when the app starts.
export function captureAttribution() {
  const now = classify()
  const tagged = now.campaign || now.source !== 'direct' || now.click_id
  const first = read(localStorage, FT)
  const fresh = !first || (first.channel === 'direct' && tagged) || Date.now() - new Date(first.at).getTime() > DAYS * 864e5
  if (fresh) write(localStorage, FT, now)
  // a tagged visit replaces last touch; a plain reload keeps what we already know
  if (tagged || !read(sessionStorage, LT)) write(sessionStorage, LT, now)
}

export function attribution(): Record<string, string> {
  const f = read(localStorage, FT), l = read(sessionStorage, LT) || f
  if (!f || !l) {
    // storage blocked (some in-app browsers): use what this page load shows
    const c = classify()
    return { channel: c.channel, source: c.source, medium: c.medium, campaign: c.campaign, content: c.content, click_id: c.click_id, landing: c.landing, first_channel: c.channel, first_source: c.source, first_medium: c.medium, first_campaign: c.campaign, first_landing: c.landing, first_seen: c.at }
  }
  return {
    channel: l.channel, source: l.source, medium: l.medium, campaign: l.campaign, content: l.content, click_id: l.click_id, landing: l.landing,
    first_channel: f.channel, first_source: f.source, first_medium: f.medium, first_campaign: f.campaign, first_landing: f.landing, first_seen: f.at,
  }
}

// One short line for the end of a WhatsApp or email message, so every enquiry says where it came from.
export function sourceLine(): string {
  const a = attribution()
  if (!a.channel) return ''
  const bits = [a.channel, a.source && a.source !== a.channel ? a.source : '', a.campaign].filter(Boolean)
  const first = a.first_channel && (a.first_channel !== a.channel || a.first_source !== a.source) ? ` (first visit: ${a.first_channel}${a.first_source ? ' / ' + a.first_source : ''})` : ''
  return `Came from: ${bits.join(' / ')}${first}`
}
