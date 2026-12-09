import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'

export default function NotFound() {
  return (
    <main>
      <SEO title="Page not found | CreatedByMohit" description="That page does not exist. Here are the places most people are looking for." canonical="/404" noindex />
      <Nav />
      <section className="nf">
        <div className="cw nf__in">
          <p className="nf__code" aria-hidden>404</p>
          <h1>This page isn’t here.</h1>
          <p className="sub">The link may be old or mistyped. These are the places people usually want:</p>
          <div className="nf__links">
            <Link to="/" className="btn btn--primary">Go to the homepage</Link>
            <Link to="/booking" className="btn">Book a 30-minute call</Link>
            <Link to="/blog" className="btn">Read the articles</Link>
            <Link to="/#work" className="btn">See our work</Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
