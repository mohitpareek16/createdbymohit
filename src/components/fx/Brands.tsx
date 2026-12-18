import { FEATURED, getAllWebsites } from '../../data/websites'

// One quiet static line of featured brands.
export default function Brands() {
  const all = getAllWebsites()
  const names = FEATURED.map(slug => all.find(s => s.slug === slug)?.title).filter(Boolean).slice(0, 8) as string[]
  return (
    <section className="brands" id="clients" aria-label="Some of the brands we have built for">
      <ul className="brands__track brands__track--static">
        {names.map(n => <li key={n}>{n}</li>)}
      </ul>
    </section>
  )
}
