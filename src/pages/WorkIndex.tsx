import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { getAllWebsites, isLive } from '../data/websites'
import { workShot } from '../data/shots'

export default function WorkIndex() {
  const list = getAllWebsites()
  return (
    <main>
      <SEO title="Our work: websites, tools and automations" description="Websites, tools and automations we have built for businesses. Each one started with a problem, not a template." canonical="/work" />
      <Nav />
      <section className="cw wkx wkx--page">
        <h1 className="h2">Our work</h1>
        <p className="sub">Websites, tools and automations we have built. Each one started with a problem, not a template.</p>
        <ul className="wkx__grid">
          {list.map(s => (
            <li key={s.slug}>
              <Link to={`/work/site/${s.slug}`} className="wkx__card">
                {workShot(s.slug) ? <img src={workShot(s.slug)} alt="" loading="lazy" decoding="async" /> : <span className="ribbon__ph" style={{ background: s.gradient }} aria-hidden />}
                <b>{s.title}</b><span>{s.category}{isLive(s) ? ' · Live' : ''}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </main>
  )
}
