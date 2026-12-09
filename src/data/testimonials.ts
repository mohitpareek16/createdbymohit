// Testimonials. A quote is shown to visitors ONLY when approved is true, meaning the person has
// read it and agreed (or edited it). Pending drafts are visible only at /?preview=testimonials.
// To publish one: replace the quote with the person's approved words, check name, title and company,
// then set approved: true.
export interface Testimonial {
  id: string
  quote: string
  name: string       // empty for a company-only quote
  role: string
  company: string
  approved: boolean
}

export const TESTIMONIALS: Testimonial[] = [
  { id: 'kontent', name: 'Mukul Purohit', role: 'Founder & CEO', company: 'Kontent Media Private Limited', approved: false,
    quote: 'We gave them our brief and they came back with every problem we had, and a clear idea for how to fix it. We never had to explain anything twice.' },
  { id: 'multiphase', name: 'Mehul Purohit', role: 'Managing Director', company: 'Multiphase Digital', approved: false,
    quote: 'What stood out was the speed and how quickly they responded. The whole team appreciated how smoothly everything was delivered.' },
  { id: 'shadan', name: 'Devendra Purohit', role: 'Founder', company: 'Shadan Media', approved: false,
    quote: 'Creative, quick and easy to work with. They took our brief and turned it into something we were proud to put our name on.' },
  { id: 'adiveda', name: 'Shivangini', role: 'COO', company: 'Adi Veda', approved: false,
    quote: 'They added AI to our system in a way that makes everyday work much easier for our team. It feels simple, not technical.' },
  { id: 'sanatan', name: 'Vasu', role: 'Trustee', company: 'Sanatan Vishwa Foundation', approved: false,
    quote: 'They understood what we were trying to do, found where the problems were and proposed ideas that fit us.' },
  { id: 'daamji', name: 'Vasu', role: 'Founder', company: 'Daamji', approved: false,
    quote: 'Clear thinking, fast replies and a result that suits our business. We always knew what was happening.' },
  { id: 'minaxi', name: 'Sukh Pareek', role: 'Managing Director', company: 'Minaxi Marketing', approved: false,
    quote: 'They listened to our brief, found the problems and suggested ideas we had not thought of.' },
  { id: 'infu', name: 'Yogesh Yogi', role: 'Project Manager', company: 'Infu Market', approved: false,
    quote: 'Quick, responsible and creative. The team appreciated how they delivered.' },
  { id: 'pixelpen', name: 'Dinesh Bishnoi', role: 'Founder', company: 'Pixel Pen', approved: false,
    quote: 'Immensely creative work, delivered on time. They brought ideas we had not thought of.' },
  { id: 'jammer', name: '', role: '', company: 'Jammer', approved: false,
    quote: 'We gave our brief. They found the problems and proposed the idea.' },
  { id: 'cipher', name: '', role: '', company: 'Cipher Schools', approved: false,
    quote: 'Fast, responsible and creative.' },
  { id: 'agrivia', name: '', role: '', company: 'Agrivia', approved: false,
    quote: 'They made our system simpler for the people who use it every day.' },
]
