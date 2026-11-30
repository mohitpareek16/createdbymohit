// Screenshots of live project sites, in public/work/<slug>.webp. Regenerate with scripts/capture-work.cjs.
export const SHOTS: string[] = ['aepgroup','agrivia','babaazam','banarsilassi','bookcloud','brocode','cipherschools','cup-of-smiles','daamji','dartbharat','growumedia','infumarket','jyotishhvaastu','kontentmedia','minaximarketing','multiphasedigital','ops-kontentmedia','raasrangdance','sanatanvishwa','shivamresort','thesoulroot']
export const workShot = (slug: string) => (SHOTS.includes(slug) ? `/work/${slug}.webp` : '')
