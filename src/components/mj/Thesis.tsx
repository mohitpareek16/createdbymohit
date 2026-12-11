import { Link } from 'react-router-dom'
import Scramble from '../fx/Scramble'
import Explainer from '../Explainer'

const POINTS = [
  { t: 'A product is built for the average company', d: 'Yours is not average. The way your business moves is the thing that makes it yours, and a ready-made product cannot know it.' },
  { t: 'Every new tool adds another place for the truth to sit', d: 'Five tools mean five logins and a person copying between them. The company slowly becomes the glue.' },
  { t: 'You rent the workflow', d: 'The features, the price and the roadmap are someone else’s decision. When they change, your team changes.' },
]

export function Thesis() {
  return (
    <section className="sec th" id="view" aria-labelledby="th-h">
      <div className="cw">
        <p className="th__eye">Our view</p>
        <h2 id="th-h" className="th__h"><Scramble text="Why a SaaS product won’t fit your company." /></h2>
        <p className="th__lead">Most companies buy a product and then reshape how they work to suit it. We think that is the wrong way round. A company should be built around its own system, and the tools and products should be built around that system.</p>
        <div className="th__flip" role="group" aria-label="Two ways of working">
          <div className="th__way th__way--old">
            <span>The usual way</span>
            <div className="th__row"><b>Company</b><i aria-hidden>bends to fit</i><b>Tool</b></div>
            <p>The product decides how you work.</p>
          </div>
          <div className="th__way th__way--new">
            <span>Our way</span>
            <div className="th__row"><b>System</b><i aria-hidden>shapes</i><b>Tools</b></div>
            <p>Your system decides what gets built, so every tool fits how you already work.</p>
          </div>
        </div>
        <Explainer title="Watch: why products should fit the system" sub="A short explainer of how we think about it." />
        <ul className="th__pts">
          {POINTS.map((p, i) => <li key={p.t}><span aria-hidden>0{i + 1}</span><h3>{p.t}</h3><p>{p.d}</p></li>)}
        </ul>
      </div>
    </section>
  )
}

export function Industries() {
  return (
    <section className="sec ind" id="industries" aria-labelledby="ind-h">
      <div className="cw">
        <p className="th__eye">Industries we work in</p>
        <h2 id="ind-h" className="th__h">Where we go deep.</h2>
        <div className="ind__grid">
          <Link to="/real-estate" className="ind__card ind__card--on">
            <span className="ind__tag">Now open</span>
            <h3>Real estate</h3>
            <p>For agents, brokers and agencies. AI helpers for every step, from the first enquiry to after the deal.</p>
            <b>See the real estate system <i aria-hidden>→</i></b>
          </Link>
          <div className="ind__card ind__card--soon" aria-disabled="true">
            <span className="ind__tag">Coming next</span>
            <h3>Agencies</h3>
            <p>The same approach for agencies: one system around the way you already work.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
