import { TESTIMONIALS, type Testimonial } from '../../data/testimonials'

function Card({ t, preview, hidden }: { t: Testimonial; preview: boolean; hidden?: boolean }) {
  return (
    <li className="tm__card" aria-hidden={hidden || undefined}>
      <blockquote><p>{t.quote}</p></blockquote>
      <footer>
        <b>{t.name || t.company}</b>
        <span>{[t.name ? t.role : '', t.name ? t.company : ''].filter(Boolean).join(', ')}</span>
        {preview && !t.approved && <i className="tm__pending">Pending approval</i>}
      </footer>
    </li>
  )
}

// Two rows that drift in opposite directions. Only approved quotes are shown to visitors.
export default function Testimonials() {
  const preview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === 'testimonials'
  const items = TESTIMONIALS.filter(t => t.approved || preview)
  if (items.length === 0) return null
  const a = items.filter((_, i) => i % 2 === 0), b = items.filter((_, i) => i % 2 === 1)
  const row = (list: Testimonial[], cls: string) => {
    const filled = list.length < 4 ? [...list, ...list, ...list] : list
    return (
      <div className={`tm__row ${cls}`}>
        <ul className="tm__track">
          {[...filled, ...filled].map((t, i) => <Card key={`${t.id}-${i}`} t={t} preview={preview} hidden={i >= filled.length} />)}
        </ul>
      </div>
    )
  }
  return (
    <section className="tm" id="testimonials" aria-labelledby="tm-h">
      <div className="cw"><h2 id="tm-h" className="h2">What clients say.</h2></div>
      <div className="tm__rows">{row(a, 'tm__row--l')}{b.length > 0 && row(b, 'tm__row--r')}</div>
      {preview && <p className="cw tm__note">Preview only: quotes marked “Pending approval” are not visible to visitors.</p>}
    </section>
  )
}
