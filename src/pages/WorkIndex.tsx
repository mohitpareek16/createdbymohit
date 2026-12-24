import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { getAllWebsites, isLive } from '../data/websites'
import { workShot } from '../data/shots'

export default function WorkIndex() {
  const list = getAllWebsites()
  const seen = list.filter(s => workShot(s.slug)), rest = list.filter(s => !workShot(s.slug))
  return (
    <main>
      <SEO title="Our work: websites, tools and automations" description="Websites, tools and automations we have built for businesses. Each one started with a problem, not a template." canonical="/work" />
      <Nav />
      <section className="cw wkx wkx--page">
        <h1 className="h2">Our work</h1>
        <p className="sub">Websites, tools and automations we have built. Each one started with a problem, not a template.</p>
        <ul className="wkx__grid">
          {seen.map(s => (
            <li key={s.slug}>
              <Link to={`/work/site/${s.slug}`} className="wkx__card">
                <img src={workShot(s.slug)} alt="" width={960} height={600} loading="lazy" decoding="async" />
                <b>{s.title}</b><span>{s.category}{isLive(s) ? ' · Live' : ''}</span>
              </Link>
            </li>
          ))}
        </ul>
        <h2 className="wkx__h">More projects</h2>
        <ul className="wkx__more">{rest.map(s => <li key={s.slug}><Link to={`/work/site/${s.slug}`}><b>{s.title}</b><span>{s.category}</span></Link></li>)}</ul>
      </section>
      <Footer />
    </main>
  )
}
