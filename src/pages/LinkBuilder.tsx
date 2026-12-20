import { useEffect, useMemo, useState } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'

const SITE = 'https://createdbymohit.com'
const PAGES = [['Course page', '/learn'], ['Real estate page', '/real-estate'], ['Homepage', '/'], ['Book a call', '/booking'], ['Blog', '/blog'], ['About', '/about']]
// Ready-made course links: one per place you are pushing it. Copy and paste.
const COURSE_LINKS: { n: string; s: string; m: string; c: string }[] = [
  { n: 'YouTube video description', s: 'youtube', m: 'social', c: 'video-description' },
  { n: 'YouTube pinned comment', s: 'youtube', m: 'social', c: 'pinned-comment' },
  { n: 'Instagram reel (bio or comment link)', s: 'instagram', m: 'social', c: 'reel' },
  { n: 'Instagram story link sticker', s: 'instagram', m: 'social', c: 'story' },
  { n: 'Instagram bio link', s: 'instagram', m: 'social', c: 'bio' },
  { n: 'Facebook video or post', s: 'facebook', m: 'social', c: 'video' },
  { n: 'Meta ad (Facebook and Instagram)', s: 'facebook', m: 'paid_social', c: 'ad-1' },
]
const WHERE: { n: string; s: string; m: string }[] = [
  { n: 'YouTube video', s: 'youtube', m: 'social' },
  { n: 'Instagram reel', s: 'instagram', m: 'social' },
  { n: 'Instagram story', s: 'instagram', m: 'social' },
  { n: 'Facebook video', s: 'facebook', m: 'social' },
  { n: 'WhatsApp outreach', s: 'whatsapp', m: 'outreach' },
  { n: 'Email outreach', s: 'email', m: 'outreach' },
  { n: 'LinkedIn message', s: 'linkedin', m: 'outreach' },
  { n: 'LinkedIn post or bio', s: 'linkedin', m: 'social' },
  { n: 'Instagram bio or story', s: 'instagram', m: 'social' },
  { n: 'Instagram message', s: 'instagram', m: 'outreach' },
  { n: 'YouTube description', s: 'youtube', m: 'social' },
  { n: 'Facebook', s: 'facebook', m: 'social' },
  { n: 'Google Ads', s: 'google', m: 'cpc' },
  { n: 'Meta ads', s: 'facebook', m: 'paid_social' },
  { n: 'LinkedIn ads', s: 'linkedin', m: 'paid_social' },
]
const clean = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9_ -]/g, '').replace(/\s+/g, '-')
const KEY = 'cbm-links'

export default function LinkBuilder() {
  const [page, setPage] = useState('/learn')
  const [custom, setCustom] = useState('')
  const [w, setW] = useState(0)
  const [campaign, setCampaign] = useState('course-launch')
  const [content, setContent] = useState('')
  const [copied, setCopied] = useState('')
  const [saved, setSaved] = useState<{ label: string; url: string }[]>([])
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem(KEY) || '[]')) } catch { /* ignore */ } }, [])
  const courseUrl = (c: { s: string; m: string; c: string }) => `${SITE}/learn?${new URLSearchParams({ utm_source: c.s, utm_medium: c.m, utm_campaign: 'course-launch', utm_content: c.c }).toString()}`
  const path = custom.trim() ? '/' + custom.trim().replace(/^\/+/, '') : page
  const url = useMemo(() => {
    const q = new URLSearchParams({ utm_source: WHERE[w].s, utm_medium: WHERE[w].m, utm_campaign: clean(campaign) || 'untitled' })
    if (clean(content)) q.set('utm_content', clean(content))
    return `${SITE}${path}?${q.toString()}`
  }, [path, w, campaign, content])
  const copy = async (u: string, label: string) => {
    try { await navigator.clipboard.writeText(u) } catch { /* fall back below */ }
    setCopied(u)
    window.setTimeout(() => setCopied(''), 1600)
    if (label) {
      const next = [{ label, url: u }, ...saved.filter(x => x.url !== u)].slice(0, 30)
      setSaved(next)
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* ignore */ }
    }
  }
  return (
    <main>
      <SEO title="Link builder" description="Tagged links for outreach, social and ads." canonical="/links" noindex />
      <Nav />
      <section className="sec lb">
        <div className="cw lb__grid">
          <div>
            <p className="th__eye">Private tool</p>
            <h1 className="th__h">Tagged links.</h1>
            <p className="th__lead">Use one of these links every time you share the site. Analytics and your lead sheet then show exactly where each visitor and enquiry came from.</p>
          </div>
          <div className="lb__card">
            <label>Page to send people to
              <select value={page} onChange={e => { setPage(e.target.value); setCustom('') }}>
                {PAGES.map(([n, p]) => <option key={p} value={p}>{n} ({p})</option>)}
              </select>
            </label>
            <label>Or a custom path (an article, for example)
              <input value={custom} onChange={e => setCustom(e.target.value)} placeholder="blog/website-that-turns-visitors-into-enquiries" />
            </label>
            <fieldset>
              <legend>Where will you share it?</legend>
              <div className="lb__chips">
                {WHERE.map((x, i) => <button type="button" key={x.n} aria-pressed={w === i} onClick={() => setW(i)}>{x.n}</button>)}
              </div>
            </fieldset>
            <label>Campaign name
              <input value={campaign} onChange={e => setCampaign(e.target.value)} placeholder="real-estate-outreach" />
            </label>
            <label>Message version (optional)
              <input value={content} onChange={e => setContent(e.target.value)} placeholder="message-a" />
            </label>
            <div className="lb__out">
              <code>{url}</code>
              <button type="button" className="btn btn--primary" onClick={() => copy(url, `${WHERE[w].n} · ${clean(campaign)}${clean(content) ? ' · ' + clean(content) : ''}`)}>{copied === url ? 'Copied' : 'Copy link'}</button>
            </div>
            <p className="lb__note">Source <b>{WHERE[w].s}</b>, medium <b>{WHERE[w].m}</b>. Outreach shows as the channel “outreach”, tagged social posts as “social”, ads as “paid”. Search visitors need no tag.</p>
          </div>
        </div>
        <div className="cw lb__saved">
          <h2>Course links, ready to paste</h2>
          <ul>
            {COURSE_LINKS.map(c => { const u = courseUrl(c); return (
              <li key={c.n}><div><b>{c.n}</b><code>{u}</code></div><button type="button" className="btn" onClick={() => copy(u, '')}>{copied === u ? 'Copied' : 'Copy'}</button></li>
            ) })}
          </ul>
          <p className="lb__note">For several Meta ads, change <code>ad-1</code> to <code>ad-2</code>, <code>ad-3</code> and so on, so you can see which creative sells. For ads, paste only the part after <code>?</code> into the ad’s URL parameters field if Meta asks for it.</p>
        </div>
        {saved.length > 0 && (
          <div className="cw lb__saved">
            <h2>Links you made</h2>
            <ul>
              {saved.map(s => (
                <li key={s.url}><div><b>{s.label}</b><code>{s.url}</code></div><button type="button" className="btn" onClick={() => copy(s.url, '')}>{copied === s.url ? 'Copied' : 'Copy'}</button></li>
              ))}
            </ul>
            <p className="lb__note">Saved only in this browser.</p>
          </div>
        )}
      </section>
      <Footer />
    </main>
  )
}
