import { useEffect, useRef } from 'react'
import { STATS } from '../../data/home'
import { getAllWebsites } from '../../data/websites'

const HEAD: { t: string; serif?: boolean }[] = [{ t: 'Find the problem.' }, { t: 'Build the fix.', serif: true }]

export function Hero() {
  let i = 0
  return (
    <section className="hero2" id="top" aria-labelledby="hero-h">
      <div className="hero2__bg" aria-hidden />
      <div className="fcard" style={{ left: '6%', top: '24%' }}><div className="fcard__inner"><b><i />New enquiry</b><span>Example: 2 BHK, Vaishali Nagar</span></div></div>
      <div className="fcard" style={{ right: '6%', top: '20%' }}><div className="fcard__inner" style={{ animationDelay: '-2s' }}><b><i />Invoice paid</b><span>Example: #1082, sent automatically</span></div></div>
      <div className="fcard" style={{ left: '9%', bottom: '18%' }}><div className="fcard__inner" style={{ animationDelay: '-4s' }}><b><i />Today’s sales</b><span>Example: updated a minute ago</span></div></div>
      <div className="fcard" style={{ right: '8%', bottom: '22%' }}><div className="fcard__inner" style={{ animationDelay: '-5.5s' }}><b><i />Follow-up due</b><span>Example: 3 leads, sent at 10 am</span></div></div>
      <div className="cw hero2__in">
        <a href="#backed" className="kick fade-up" style={{ animationDelay: '.1s' }}><span className="kick__dot" aria-hidden />Built for Kontent Media and 30 more</a>
        <h1 id="hero-h" aria-label="Find the problem. Build the fix.">
          {HEAD.map((part, p) => (
            <span key={p} className={part.serif ? 'serif' : undefined} aria-hidden style={{ display: 'block' }}>
              {part.t.split(' ').map((word, w, arr) => (
                <span key={w} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                  {[...word].map((c, k) => <span key={k} className="ch" style={{ animationDelay: `${0.15 + (i++) * 0.028}s` }}>{c}</span>)}
                  {w < arr.length - 1 ? <span className="sp"> </span> : null}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero2__lead fade-up" style={{ animationDelay: '1.1s' }}>I’m Mohit, a freelance designer and builder in Jaipur. I find what slows your business down and build the fix: websites, tools and automations.</p>
        <div className="hero2__actions fade-up" style={{ animationDelay: '1.3s' }}>
          <a href="#contact" className="btn btn--primary">Tell me your problem <span className="arr">→</span></a>
          <a href="#work" className="btn">See my work</a>
        </div>
      </div>
      <span className="hero2__hint" aria-hidden />
    </section>
  )
}

const INTRO = 'Most businesses don’t need more software. They need the right fix for the one thing that keeps going wrong. I find it, show you two or three ways to solve it, and build the one you choose.'

function Intro() {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = Array.from(el.querySelectorAll<HTMLElement>('.w'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { words.forEach(w => w.classList.add('on')); return }
    const on = () => {
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)))
      const n = Math.round(p * words.length)
      words.forEach((w, i) => w.classList.toggle('on', i < n))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return <p ref={ref} className="intro">{INTRO.split(' ').map((w, i) => <span key={i}><span className="w">{w}</span> </span>)}</p>
}

export function Lift({ children }: { children: React.ReactNode }) {
  const names = getAllWebsites().map(p => p.title)
  return (
    <div className="lift">
      <section className="sec" aria-label="Why work with me">
        <div className="cw">
          <Intro />
          <div className="stats">
            {STATS.map(s => <div key={s.l}><b>{s.v}</b><span>{s.l}</span></div>)}
          </div>
        </div>
        <div className="marq" aria-label="Some of the businesses I’ve built for">
          <div className="marq__track">
            {[...names, ...names].map((n, i) => <span key={i} aria-hidden={i >= names.length}>{n}</span>)}
          </div>
        </div>
      </section>
      {children}
    </div>
  )
}

const ICON = {
  grid: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>,
  flow: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M4 7h11M4 12h16M4 17h8" /></svg>,
  site: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18" /></svg>,
}

export function Kontent() {
  return (
    <section className="sec" id="backed" aria-labelledby="backed-h" style={{ paddingTop: 'clamp(70px, 9vw, 120px)' }}>
      <div className="cw">
        <div className="kpanel rv">
          <div>
            <div className="klock"><span className="klock__k" aria-hidden>K</span><span>Kontent Media × createdby<span style={{ color: 'var(--acc-text)' }}>mohit</span></span></div>
            <h2 id="backed-h">Built for Kontent Media.</h2>
            <p className="sub" style={{ marginTop: 18 }}>Kontent Media is a content marketing agency for Indian businesses. I designed and built their website, and Kontent OPS, the internal workspace their team runs on every day.</p>
          </div>
          <div>
            <div className="krow"><span className="krow__icon">{ICON.grid}</span><div><b>One workspace for the whole team</b><p>Projects, team workflows, client deliverables and campaign performance in one place.</p></div></div>
            <div className="krow"><span className="krow__icon">{ICON.flow}</span><div><b>Designed for the ops team</b><p>Project pipelines, task tracking and reporting views, shaped around how they already work.</p></div></div>
            <div className="krow"><span className="krow__icon">{ICON.site}</span><div><b>The brand and the website too</b><p>A brand identity and a clean site that positions them as a premium content partner.</p></div></div>
          </div>
          <div className="kstrip"><span>Kontent OPS: projects, workflows and deliverables, in one workspace.</span><a href="#work" className="link-u" style={{ color: 'var(--acc-text)', fontWeight: 600 }}>See it in my work →</a></div>
        </div>
      </div>
    </section>
  )
}
