import { COURSE } from '../data/studio'
import { offerOpen } from '../learn/seasons'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

/** The course price. While the offer runs it always shows the full price cut, then the offer price. */
export default function Price() {
  if (!offerOpen()) return <>{inr(COURSE.fullPrice)}</>
  return <span className="cut"><span className="sr-only">Full price </span><s>{inr(COURSE.fullPrice)}</s><span className="sr-only">, now</span> <span>{inr(COURSE.offerPrice)}</span></span>
}
