import { Link } from 'react-router-dom'
import { COURSE } from '../../data/studio'
import { track } from '../../lib/analytics'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

// A loud pointer from the homepage to the course page. Every click joins the visitor's trail.
export default function CourseBand() {
  const open = Date.now() < new Date(COURSE.prelaunchEnds).getTime()
  const go = (placement: string) => () => track('home_course_click', { placement })
  return (
    <section className="cband" id="course" aria-labelledby="cband-h">
      <div className="cw cband__in">
        <div className="cband__copy">
          <p className="cband__tag">New course · pre-launch</p>
          <h2 id="cband-h">34 leads in a single day. <span>₹16 lakh closed.</span></h2>
          <p>The three funnels behind it, with 6 free bonuses. Taught to 500+ students.</p>
          <div className="cband__row">
            <Link to="/learn" className="btn cband__cta" onClick={go('band_cta')}>See the course{open ? ` · ${inr(COURSE.prelaunchPrice)}` : ''}</Link>
            {open && <span className="cband__was">Price goes to {inr(COURSE.launchPrice)} after 25 Dec</span>}
          </div>
        </div>
        <Link to="/learn" className="cband__img" onClick={go('band_image')} aria-label="Open the course page">
          <img src={COURSE.poster} alt="Get consistent client inquiries: the course" width={640} height={360} loading="lazy" decoding="async" />
        </Link>
      </div>
    </section>
  )
}
