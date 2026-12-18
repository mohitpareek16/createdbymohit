import { Link, useParams } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import NotFound from './NotFound'
import { getWebsite, getAllWebsites, isLive, FEATURED } from '../data/websites'
import { workShot } from '../data/shots'

function BackArrow() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 9H3M8 4L3 9l5 5" /></svg>
}

export default function WebsiteCase() {
  const { slug } = useParams<{ slug: string }>()
  const site = getWebsite(slug ?? '')
  if (!site) return <NotFound />

  const all = getAllWebsites()
  const i = all.findIndex(p => p.slug === site.slug)
  const next = all[(i + 1) % all.length]
  const live = isLive(site)
  const why = site.availability === 'regional'
    ? 'This project is live in other markets and is not available in India.'
    : 'This project is completed, but it is not online right now.'
  const shot = workShot(site.slug)

  return (
    <main>
      <SEO title={`${site.title}: ${site.category} | CreatedByMohit`} description={site.description} canonical={`/work/site/${site.slug}`} noindex={!FEATURED.includes(site.slug)} />
      <Nav />
      <section className="wp">
        <div className="cw">
          <Link to="/work" className="backbtn"><BackArrow />All work</Link>
          <h1>{site.title}</h1>
          <p className="wp__chips">
            <span>{site.category}</span><span>{site.industry}</span>
            <span className={live ? 'wp__st wp__st--live' : 'wp__st'}>{live ? 'Completed · Live' : 'Completed'}</span>
          </p>

          <div className="wp__frame" style={shot ? undefined : { background: site.gradient }}>
            <div className="wp__bar" aria-hidden><i /><i /><i /><span>{live ? site.domain : 'Not live'}</span></div>
            {shot ? <img src={shot} alt={`${site.title} website`} width={960} height={600} decoding="async" /> : <div className="wp__ph" aria-hidden><b>{site.title}</b></div>}
          </div>

          <div className="wp__grid">
            <div>
              <h2>The project</h2>
              <p>{site.description}</p>
              <h2>What we did</h2>
              <p>{site.what}</p>
              <p className="wp__tags">{site.tags.map(t => <span key={t}>{t}</span>)}</p>
            </div>
            <aside className="wp__side">
              {live ? (
                <>
                  <h3>See it live</h3>
                  <p>Open the finished website in a new tab.</p>
                  <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary">Visit {site.domain}</a>
                </>
              ) : (
                <>
                  <h3>This project is not live</h3>
                  <p>{why} We are glad to walk you through it on a call.</p>
                  <Link to="/booking" className="btn btn--primary">Book a 30-minute call</Link>
                </>
              )}
              <Link to="/#contact" className="wp__link">Have a problem like this? Tell us.</Link>
            </aside>
          </div>

          <div className="wp__next">
            <Link to="/work" className="backbtn"><BackArrow />All work</Link>
            <Link to={`/work/site/${next.slug}`} className="wp__nextlink">Next project <b>{next.title}</b> <span aria-hidden>→</span></Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
