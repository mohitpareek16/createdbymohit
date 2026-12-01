import { getAllWebsites } from '../../data/websites'

// One quiet line of every brand we've built for. Pauses on hover; static and wrapped for reduced motion.
export default function Brands() {
  const names = getAllWebsites().map(s => s.title)
  const loop = [...names, ...names]
  return (
    <section className="brands" id="clients" aria-label={`${names.length} brands we have built for`}>
      <ul className="brands__track">
        {loop.map((n, i) => <li key={`${n}-${i}`} aria-hidden={i >= names.length ? true : undefined}>{n}</li>)}
      </ul>
    </section>
  )
}
