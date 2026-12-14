import type { ReactNode } from 'react'

// Eight independent scene compositions. Each is one component with props, so any text or number can be
// changed without touching the others. Numbers shown are examples, never claims: pass your own.

export function Frame({ children, tone = 'dark', label, className = '' }: { children: ReactNode; tone?: 'dark' | 'paper'; label?: string; className?: string }) {
  return <figure className={`sb sb--${tone} ${className}`} aria-label={label}>{children}</figure>
}

const Pill = ({ children, dot }: { children: ReactNode; dot?: 'red' | 'grey' | 'lime' }) => (
  <span className="sb-pill">{dot && <i className={`sb-dot sb-dot--${dot}`} aria-hidden />}{children}</span>
)

/* A1 Cold open */
export function ColdOpen({ title = '10 AI AUTOMATIONS', sub = 'REAL ESTATE 2027', chips = ['Missed call', 'New enquiry', '3 unread', 'Price?', 'Site visit?'] }: { title?: string; sub?: string; chips?: string[] }) {
  return (
    <Frame label="Cold open">
      <svg className="sb-city sb-city--l" viewBox="0 0 160 200" aria-hidden><g fill="none" stroke="currentColor" strokeWidth="1"><path d="M10 200V70l50-20v150M60 50l50 20v130M20 90h30M20 110h30M20 130h30M70 80h30M70 100h30M70 120h30" /><path d="M110 200V120l40-15v95M120 130h20M120 150h20" /></g></svg>
      <svg className="sb-city sb-city--r" viewBox="0 0 160 200" aria-hidden><g fill="none" stroke="currentColor" strokeWidth="1"><path d="M150 200V60l-50 22v118M100 82L50 60v140M60 90h30M60 110h30M60 130h30M110 100h30M110 120h30" /><path d="M50 200V130L10 118v82" /></g></svg>
      <div className="sb-open">
        <div className="sb-open__chips">
          <Pill dot="red">{chips[0]}</Pill><Pill dot="grey">{chips[1]}</Pill><Pill dot="grey">{chips[2]}</Pill>
        </div>
        <h3 className="sb-h1">{title}</h3>
        <p className="sb-label sb-label--wide">{sub}</p>
        <svg className="sb-pulse" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden><path d="M0 28H150L172 12L196 24L220 8L246 28H400" /></svg>
        <div className="sb-open__q"><Pill dot="grey">{chips[3]}</Pill><Pill dot="grey">{chips[4]}</Pill></div>
      </div>
    </Frame>
  )
}

/* A2 Top 3 locked */
export function TopThree({ lockedLabel = 'TOP 3 = FULL', lockedSub = 'AUTOPILOT', count = 10, locked = 3 }: { lockedLabel?: string; lockedSub?: string; count?: number; locked?: number }) {
  const widths = [78, 86, 70, 60, 66, 52, 58, 46, 50, 40]
  return (
    <Frame label="Top three locked">
      <div className="sb-top">
        <ol className="sb-rank">
          {Array.from({ length: count }, (_, i) => (
            <li key={i} className={i < locked ? 'is-on' : ''}><b>#{String(i + 1).padStart(2, '0')}</b><span><i style={{ width: `${widths[i % widths.length]}%` }} /></span></li>
          ))}
        </ol>
        <div className="sb-lock">
          <svg viewBox="0 0 48 56" aria-hidden><rect x="6" y="22" width="36" height="30" rx="6" /><path d="M14 22v-7a10 10 0 0 1 20 0v7" /><circle cx="24" cy="37" r="3" /></svg>
          <p className="sb-label">{lockedLabel}</p><p className="sb-lime">{lockedSub}</p>
        </div>
      </div>
    </Frame>
  )
}

/* A3 The speed-to-lead leak */
export function SpeedLeak({ timer = '04:30:00', fast = 'under 5 min', slow = '4 to 6 hrs', warn = 'CALLS GO UNANSWERED', example = true }: { timer?: string; fast?: string; slow?: string; warn?: string; example?: boolean }) {
  return (
    <Frame label="Speed to lead">
      <div className="sb-leak">
        <div>
          <p className="sb-label sb-label--lime">FIRST REPLY TIME</p>
          <p className="sb-timer">{timer}</p>
          <div className="sb-lead"><i aria-hidden /><div><b>New lead</b><span>No reply yet</span></div></div>
        </div>
        <div className="sb-curve">
          <p className="sb-small">{fast}</p>
          <svg viewBox="0 0 200 120" aria-hidden><defs><linearGradient id="sbfade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#A5FF82" stopOpacity=".35" /><stop offset="1" stopColor="#A5FF82" stopOpacity="0" /></linearGradient></defs><path d="M10 10C40 70 90 100 190 106V116H10Z" fill="url(#sbfade)" /><path d="M10 10C40 70 90 100 190 106" fill="none" stroke="#A5FF82" strokeWidth="2.5" /><circle cx="10" cy="10" r="5" fill="#A5FF82" /><circle cx="190" cy="106" r="5" fill="#A5FF82" /></svg>
          <p className="sb-small sb-small--r">{slow}</p>
          <p className="sb-warn">{warn}</p>
        </div>
      </div>
      {example && <span className="sb-ex">Example</span>}
    </Frame>
  )
}

/* A4 The node flow: raw photos to ready posts */
export function ListingFlow({ tag = '#10', title = '60-second listing launch', timer = '00:60' }: { tag?: string; title?: string; timer?: string }) {
  const Node = ({ n, t, s, on }: { n: string; t: string; s: string; on?: boolean }) => (
    <div className={`sb-node${on ? ' is-on' : ''}`}><p className="sb-micro">{n}</p><b>{t}</b><span>{s}</span></div>
  )
  return (
    <Frame label="Listing launch flow">
      <div className="sb-flow">
        <span className="sb-chip">{tag}</span>
        <h3 className="sb-h2">{title}</h3>
        <div className="sb-nodes">
          <Node n="01 TRIGGER" t="Raw photos" s="+ 4 bullet points" />
          <span className="sb-arrow" aria-hidden>→</span>
          <Node n="02 AI BRAIN" t="Vision AI" s="finds the highlights" on />
          <span className="sb-arrow" aria-hidden>→</span>
          <Node n="03 OUTPUT" t="Ready posts" s="portal, IG, WhatsApp" />
        </div>
        <p className="sb-clock">{timer}</p>
      </div>
    </Frame>
  )
}

/* A5 Buyer went quiet */
export function QuietBuyer({ tag = '#06', line1 = 'Buyer went quiet?', line2 = 'AI finds out why.', objection = 'Kitchen too small' }: { tag?: string; line1?: string; line2?: string; objection?: string }) {
  return (
    <Frame label="Buyer went quiet">
      <div className="sb-quiet">
        <div>
          <span className="sb-chip">{tag}</span>
          <h3 className="sb-h2">{line1}<br /><em>{line2}</em></h3>
          <p className="sb-small">Objection logged</p>
          <span className="sb-objection">{objection}</span>
        </div>
        <div className="sb-phone" aria-hidden>
          <p className="sb-phone__t">Site visit follow-up</p>
          <p className="sb-bub">How was the flat?</p>
          <p className="sb-bub sb-bub--me">The kitchen felt a bit small</p>
          <div className="sb-unit"><b>Unit A</b><span>bigger kitchen</span></div>
          <div className="sb-unit"><b>Unit B</b><span>open kitchen</span></div>
        </div>
      </div>
    </Frame>
  )
}

/* A6 God tier: the 15-second reply */
export function GodTier({ tag = '#01', tier = 'GOD TIER', timer = '00:15', ask = 'Which one will you install first?' }: { tag?: string; tier?: string; timer?: string; ask?: string }) {
  return (
    <Frame label="God tier automation">
      <div className="sb-god">
        <div className="sb-god__top"><span className="sb-chip">{tag}</span><span className="sb-label sb-label--lime">{tier}</span><span className="sb-clock sb-clock--sm">{timer}</span></div>
        <div className="sb-god__row">
          <div className="sb-node"><b>Lead in</b><span>Meta ad</span></div>
          <span className="sb-arrow" aria-hidden>→</span>
          <div className="sb-node is-solid"><b>Reply</b><span>WhatsApp</span></div>
          <span className="sb-arrow" aria-hidden>→</span>
          <ul className="sb-check">{[['Budget', 1], ['Area', 1], ['Timeline', 1], ['Loan / self', 0]].map(([t, on]) => <li key={String(t)} className={on ? 'is-on' : ''}><i aria-hidden />{t}</li>)}</ul>
          <span className="sb-arrow" aria-hidden>→</span>
          <div className="sb-node is-solid"><b>Hot lead</b><span>alert sent</span></div>
        </div>
        <p className="sb-ask">{ask}</p>
      </div>
    </Frame>
  )
}

/* B1 Framed picture with cut-outs */
export function FramedPicture({ q1 = 'Do you know', q2 = 'where it', q3 = 'goes?', tag = 'The lead' }: { q1?: string; q2?: string; q3?: string; tag?: string }) {
  return (
    <Frame tone="paper" label="Framed picture">
      <i className="sb-tape sb-tape--a" aria-hidden /><i className="sb-tape sb-tape--b" aria-hidden />
      <div className="sb-framed">
        <div className="sb-photo" aria-hidden><svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMid slice"><rect width="120" height="150" fill="#9a9d98" /><path d="M0 150V70L70 20l50 30v100Z" fill="#3a3e38" /><path d="M70 20v130" stroke="#c9ccc6" strokeWidth="1.5" /><path d="M0 70l70-50" stroke="#e1e3de" strokeWidth="1.5" /></svg><span className="sb-photo__tag">{tag}</span><i className="sb-corner sb-corner--tl" /><i className="sb-corner sb-corner--tr" /><i className="sb-corner sb-corner--bl" /><i className="sb-corner sb-corner--br" /></div>
        <div className="sb-q"><p>{q1}<br />{q2}</p><h3>{q3}</h3><i aria-hidden /></div>
      </div>
    </Frame>
  )
}

/* B2 Words on a line */
export function WordsLine({ words = ['Lead', 'comes', 'nobody', 'replies'] }: { words?: string[] }) {
  return (
    <Frame tone="paper" label="Words on a line">
      <div className="sb-words"><i className="sb-words__line" aria-hidden />
        {words.map((w, i) => <span key={w} className={`sb-word sb-word--${['ink', 'grey', 'ink', 'lime'][i % 4]}`}>{w}</span>)}
      </div>
    </Frame>
  )
}

export const SCENES = [
  { id: 'a1', name: 'Cold open', node: <ColdOpen /> },
  { id: 'a2', name: 'Top 3 locked', node: <TopThree /> },
  { id: 'a3', name: 'The speed-to-lead leak', node: <SpeedLeak /> },
  { id: 'a4', name: '#10: the node flow', node: <ListingFlow /> },
  { id: 'a5', name: '#6: the result on a phone', node: <QuietBuyer /> },
  { id: 'a6', name: '#1: God tier', node: <GodTier /> },
  { id: 'b1', name: 'Framed picture with cut-outs', node: <FramedPicture /> },
  { id: 'b2', name: 'Words on a line', node: <WordsLine /> },
]
