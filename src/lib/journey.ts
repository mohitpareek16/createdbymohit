// A visitor's trail through the site: pages opened and actions taken, in order.
// Kept in this browser for 30 days, sent with every tracked event and every lead,
// so "home page > course banner click > /learn > reserve button > form sent" can be read back later.
const KEY = 'cbm-journey-v1'
const MAX = 40
interface Store { id: string; steps: { t: number; s: string }[] }

function read(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as (Store & { at?: number }) | null
    if (raw && raw.id && Array.isArray(raw.steps) && Date.now() - (raw.at || 0) < 30 * 864e5) return raw
  } catch { /* ignore */ }
  const id = (crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now()).replace(/-/g, '').slice(0, 12)
  return { id, steps: [] }
}
function write(s: Store) { try { localStorage.setItem(KEY, JSON.stringify({ ...s, at: Date.now() })) } catch { /* ignore */ } }

let mem: Store | null = null
const store = () => (mem ||= read())

/** Adds a step to the trail. Returns the step number. */
export function addStep(label: string): number {
  const s = store()
  const last = s.steps[s.steps.length - 1]
  if (last && last.s === label && Date.now() - last.t < 1500) return s.steps.length // ignore double fires
  s.steps.push({ t: Date.now(), s: label })
  if (s.steps.length > MAX) s.steps.splice(0, s.steps.length - MAX)
  write(s)
  return s.steps.length
}

export const visitorId = () => store().id

/** The whole trail as one line, oldest first: "/ > click:home_course_banner > /learn > reserve_open:hero". */
export function journey(max = 12): string {
  const st = store().steps.slice(-max)
  return st.map(x => x.s).join(' > ')
}
