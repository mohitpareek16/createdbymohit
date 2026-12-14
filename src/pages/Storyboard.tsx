import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { SCENES } from '../storyboard/Scenes'
import '../storyboard/storyboard.css'

export default function Storyboard() {
  const a = SCENES.filter(s => s.id.startsWith('a')), b = SCENES.filter(s => s.id.startsWith('b'))
  return (
    <main>
      <SEO title="Storyboard scenes" description="Reusable scene components." canonical="/storyboard" noindex />
      <Nav />
      <section className="sbp"><div className="cw">
        <h1>Storyboard scenes</h1>
        <p className="sbp__lead">Eight independent scenes. Each one is its own component with props, so any text or number changes without touching the others. Numbers are examples, not claims.</p>
        <h2>Look A: Forest and Lime</h2>
        <div className="sbp__grid">{a.map(s => <figure className="sbp__cell" key={s.id} style={{ margin: 0 }}>{s.node}<figcaption>{s.id.toUpperCase()} · {s.name}</figcaption></figure>)}</div>
        <h2>Look B: Off-white collage</h2>
        <div className="sbp__grid">{b.map(s => <figure className="sbp__cell" key={s.id} style={{ margin: 0 }}>{s.node}<figcaption>{s.id.toUpperCase()} · {s.name}</figcaption></figure>)}</div>
      </div></section>
      <Footer />
    </main>
  )
}
