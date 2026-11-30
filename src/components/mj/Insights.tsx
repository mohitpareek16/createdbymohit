import { Link } from 'react-router-dom'
import { getAllPosts } from '../../data/blog'
import { formatDate } from '../../lib/posts'

export default function Insights() {
  const posts = getAllPosts().slice(0, 3)
  return (
    <section className="sec" id="insights" aria-labelledby="ins-h">
      <div className="cw">
        <div className="sec-head">
          <h2 id="ins-h" className="h2">What we’re learning, in plain English.</h2>
          <p className="sub">Short articles on automation, AI and the everyday problems that slow businesses down. New ones every week.</p>
        </div>
        <ul className="posts posts--ed">
          {posts.map((p, i) => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`}>
                <span className="posts__n" aria-hidden>0{i + 1}</span>
                <span className="cap">{p.category}, {p.readTime}, <time dateTime={p.date}>{formatDate(p.date)}</time></span>
                <h3>{p.title}</h3>
                <p>{p.subtitle}</p>
                <span className="posts__go" aria-hidden>Read</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/blog" className="btn" style={{ marginTop: 32 }}>Read all articles</Link>
      </div>
    </section>
  )
}
