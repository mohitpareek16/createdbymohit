export type PickGroup = 'problem' | 'business' | 'budget'

export function pickChip(group: PickGroup, value: string, scroll = true) {
  window.dispatchEvent(new CustomEvent('cbm:pick', { detail: { group, value } }))
  if (scroll) document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
