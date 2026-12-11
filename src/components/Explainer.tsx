import { useState } from 'react'
import { explainerId } from '../data/studio'

// Click to play. Nothing from YouTube loads until the visitor presses play.
export default function Explainer({ title = 'Watch the explainer', sub }: { title?: string; sub?: string }) {
  const [play, setPlay] = useState(false)
  if (!explainerId) return null
  return (
    <figure className="xv">
      <div className="xv__frame">
        {play ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${explainerId}?autoplay=1&rel=0&modestbranding=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
        ) : (
          <button type="button" onClick={() => setPlay(true)} aria-label={`Play video: ${title}`}>
            <img src={`https://i.ytimg.com/vi/${explainerId}/maxresdefault.jpg`} alt="" loading="lazy" decoding="async" onError={e => { (e.currentTarget as HTMLImageElement).src = `https://i.ytimg.com/vi/${explainerId}/hqdefault.jpg` }} />
            <span className="xv__play" aria-hidden><i /></span>
            <span className="xv__label">{title}</span>
          </button>
        )}
      </div>
      {sub && <figcaption>{sub}</figcaption>}
    </figure>
  )
}
