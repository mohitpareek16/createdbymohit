export const EMAIL = 'mohitpareekyo@gmail.com'
export const WHATSAPP_NUMBER = '916350666858'
// Paste the public link to your Cal.com (or Calendly) event, e.g. https://cal.com/your-name/30min
// The booking section on the homepage and /booking then shows the live calendar.
export const CALENDAR_URL = 'https://calendar.app.google/CtBCMpyuxpYAGcfQA'
// Short Google links cannot be shown inside a page, so they open in a new tab.
// Cal.com, Calendly and Google embed links (calendar.google.com/calendar/appointments/...) are shown inline.
export const CALENDAR_EMBED = /^https:\/\/(calendar\.google\.com\/calendar\/appointments|cal\.com|calendly\.com)\//.test(CALENDAR_URL)

export function whatsappLink(message = "Hi, I'd like to talk about a problem in my business.") {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

// Where contact and quote answers are saved as soon as someone continues (see docs/lead-sheet.md).
// Paste the Google Apps Script web app address here. Empty means nothing is saved, forms still work.
export const LEADS_ENDPOINT = 'https://script.google.com/macros/s/AKfycby6UCZ_M3dqvaXfcRLTp6lNH7vP96z3jIbQtdlyznm83-JMM97s42ZmpNn4YLFF2-U/exec'

// Analytics. Vercel Web Analytics: switch it on in the Vercel project (Analytics tab), then set vercel to true.
// Google Analytics 4: paste the measurement id (G-XXXXXXX). Microsoft Clarity: paste the project id.
export const ANALYTICS = { vercel: true, ga4: 'G-JNSD5GHQBY', clarity: 'zrrnu2opjx', metaPixel: '3645069272430599' }

export const SOCIALS = [
  { label: 'Instagram', handle: '@createdbymohit', href: 'https://www.instagram.com/createdbymohit/' },
  { label: 'LinkedIn',  handle: 'Mohit Pareek',    href: 'https://www.linkedin.com/in/mohit-pareek-b8a676204' },
  { label: 'YouTube',   handle: '@createdbymohit', href: 'https://www.youtube.com/@createdbymohit' },
  { label: 'Dribbble',  handle: 'mohit_pareek16',  href: 'https://dribbble.com/mohit_pareek16' },
  { label: 'Threads',   handle: '@createdbymohit', href: 'https://www.threads.com/@createdbymohit' },
  { label: 'X',         handle: '@createdbymohit', href: 'https://x.com/createdbymohit' },
]

export const ARTICLE_CATEGORIES = ['AI & Automation', 'Design & Digital Products', 'Business Problem Solving'] as const

// Explainer video on YouTube (unlisted works). Paste the video id or the full link, e.g. https://youtu.be/AbC123xyz_- .
// Empty means no video section is shown.
export const EXPLAINER_VIDEO = 'https://youtu.be/okDHRyBv-fs'
export const explainerId = (EXPLAINER_VIDEO.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [, /^[\w-]{11}$/.test(EXPLAINER_VIDEO) ? EXPLAINER_VIDEO : ''])[1] || ''

// The course landing page at /learn. Fill in checkoutUrl (your TagMango link) and metaPixel to switch them on.
export const COURSE = {
  name: 'The 3-System Client Acquisition Blueprint',
  checkoutUrl: 'https://tagmango.com/web/checkout/6b25679e1c3ac3cd3158e02f', // TagMango checkout. Empty: the page promises to send the link on WhatsApp.
  offerPrice: 299,
  fullPrice: 1999,
  offerEnds: '2027-01-31T23:59:59+05:30',  // the offer price stops by itself here. Change the TagMango price at the same moment.
  offerEndsText: '31 January',
  // The festival look, in order. Each one runs until its date, then the next one takes over.
  seasons: [
    { key: 'newyear', until: '2027-01-02T00:00:00+05:30' },
    { key: 'sankranti', until: '2027-01-16T00:00:00+05:30' },
    { key: 'republic', until: '2027-01-27T00:00:00+05:30' },
    { key: 'january', until: '2027-02-01T00:00:00+05:30' },
  ] as { key: 'newyear' | 'sankranti' | 'republic' | 'january'; until: string }[],
  opensAt: 50,                            // the course opens when this many people have paid
  paidSoFar: null as number | null,       // the real number of paid students. null hides the progress line. Never guess it.
  isOpen: false,                          // set true on the day the course opens
  seatsLeft: null as number | null,      // Only set a real number. null hides the seat counter.
  seatsTotal: 100,
  videoSrc: '/learn/blueprint-v2.mp4',      // the explainer video (in /public/learn). Empty hides it.
  poster: '/learn/thumbnail-v3.webp',
  community: '50,000+',                   // your own followers across Instagram, LinkedIn and YouTube. Empty hides it.
  rating: null as number | null,          // Only set a rating you can show (real reviews). null hides it.
  bonuses: [] as { t: string; d: string }[],  // Extra gifts you really give. Each shows as one more card. Empty adds none.
  proofImages: [] as { src: string; alt: string }[], // Real screenshots in /public/learn/. Empty hides the strip.
}
