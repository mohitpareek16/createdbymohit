import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { SITE, esc, loadTs, loadPosts, mdToHtml, mdToText, rfc822 } from './lib/content.mjs'

const DIST = 'dist'
const template = readFileSync(join(DIST, 'index.html'), 'utf8')
const posts = loadPosts()
const { WEBSITES, FEATURED } = await loadTs('src/data/websites.ts')
const home = await loadTs('src/data/home.ts')
const studio = await loadTs('src/data/studio.ts')

const today = new Date().toISOString().slice(0, 10)
const BRAND = 'CreatedByMohit'
const HOME_TITLE = 'CreatedByMohit: we find the problem and build the fix'
const HOME_DESC = 'A professional team of designers and builders. We find what slows your business down and build the fix: websites, tools and automations. First call free.'

const ORG_ID = `${SITE}/#studio`
const organization = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': ORG_ID,
  name: BRAND,
  url: SITE,
  logo: `${SITE}/og/home.png`,
  image: `${SITE}/og/home.png`,
  email: studio.EMAIL,
  telephone: '+916350666858',
  description: HOME_DESC,
  priceRange: '₹1,00,000+',
  areaServed: ['India', 'Worldwide'],
  address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', addressCountry: 'IN' },
  founder: { '@type': 'Person', name: 'Mohit Pareek', url: studio.SOCIALS.find(s => s.label === 'LinkedIn')?.href },
  sameAs: studio.SOCIALS.map(s => s.href),
  knowsAbout: ['Business process automation', 'Workflow automation', 'AI automation for businesses', 'Custom business software', 'Website design and development', 'UI/UX design'],
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Websites that bring enquiries' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Internal tools and dashboards' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Automation and AI for repetitive work' } },
  ],
}
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: BRAND, publisher: { '@id': ORG_ID }, inLanguage: 'en-IN' }
const faqPage = {
  '@type': 'FAQPage',
  mainEntity: home.FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}
const crumbs = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
})

const ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`
const homeNoscript = `
<h1>We untangle the work that slows you down.</h1>
<p>${esc(HOME_DESC)}</p>
<h2>In numbers</h2>
${ul(home.FACTS.map(f => `<strong>${esc(f.v)}</strong> ${esc(f.l)}`))}
<h2>What we build</h2>
${ul(home.SERVICES.map(s => `<strong>${esc(s.t)}</strong>: ${esc(s.d)}`))}
<h2>What changes when it is fixed</h2>
${ul(home.IMPACT.map(s => `<strong>${esc(s.t)}</strong>: ${esc(s.d)}`))}
<h2>Businesses we have built for</h2>
<p>${WEBSITES.map(w => `<a href="${esc(w.url)}">${esc(w.title)}</a>`).join(', ')}.</p>
<h2>How a project works</h2>
<ol><li>Tell us what keeps going wrong, on a 30-minute problem call.</li><li>We find the real problems.</li><li>You choose from two or three options, each with a price and a date.</li><li>We build it, deliver it and train your team.</li></ol>
<h2>Pricing</h2>
<p>Most projects start from ₹1 lakh. You see the price before anything is built.</p>
<h2>Questions</h2>
${home.FAQ.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
<h2>Articles</h2>
${ul(posts.map(p => `<a href="${SITE}/blog/${p.slug}">${esc(p.title)}</a>: ${esc(p.description)}`))}
<p><a href="${SITE}/booking">Book a 30-minute problem call</a> · <a href="mailto:${studio.EMAIL}">${studio.EMAIL}</a> · WhatsApp +91 63506 66858</p>`

const pages = []
pages.push({ path: '/', title: HOME_TITLE, description: HOME_DESC, image: '/og/home.png', ld: [organization, website, faqPage], html: homeNoscript, priority: '1.0', changefreq: 'weekly' })
pages.push({
  path: '/booking', title: 'Book a 30-minute problem call', description: 'Tell us what keeps going wrong. We’ll look at how the work moves today and suggest a next step.', image: '/og/booking.png', priority: '0.9',
  ld: [crumbs([['Home', '/'], ['Book a call', '/booking']])],
  html: '<h1>Book a 30-minute problem call</h1><p>Tell us what keeps going wrong. We’ll look at how the work moves today and suggest a next step. After the call we find the problems, propose solutions, your team finalises the plan, and we implement and deliver.</p>',
})
pages.push({
  path: '/checklist', title: 'Free checklist: Where do your hours go?', description: 'Five places to check for lost time, before you hire or buy new software.', image: '/og/checklist.png', priority: '0.8',
  ld: [crumbs([['Home', '/'], ['Checklist', '/checklist']])],
  html: '<h1>Where do your hours go?</h1><p>Five places to check for lost time: re-typing the same data, chasing people, looking for things, waiting on one person, and reports built by hand.</p>',
})
pages.push({
  path: '/case-study', title: 'Case study: Built around how the team works', description: 'Why we chose a custom admin for one team’s editing and visitor journey data, and what that choice involves.', image: '/og/case.png', type: 'article', priority: '0.8',
  ld: [crumbs([['Home', '/'], ['Case study', '/case-study']])],
  html: '<h1>Built around how the team works</h1><p>Why we chose a custom admin for one team’s editing and visitor journey data, and what that choice involves.</p>',
})
pages.push({
  path: '/real-estate', title: 'AI helpers for real estate agents and brokers', description: 'Every enquiry gets a quick reply and a follow-up. 32 AI helpers built around how your real estate company works, for India, Dubai, the USA and the UK.', image: '/og/home.png', priority: '0.9',
  ld: [crumbs([['Home', '/'], ['Real estate', '/real-estate']])],
  html: '<h1>Every enquiry answered. Every lead followed up.</h1><p>For real estate agents, brokers and agencies. We add AI to the way your company already works, from the first enquiry to after the deal: instant replies, steady follow-up, visit booking, listings, paperwork and a daily summary for the owner. 32 helpers, and you pick only the ones you need. Set up for India, Dubai, the USA and the UK. Backed by Kontent Media Private Limited and Founders of UAE.</p><p>Contact us on WhatsApp, by email, or book a free 30-minute call.</p>',
})
pages.push({
  path: '/learn', title: 'Get Consistent Client Inquiries: The 3-System Blueprint', description: 'How I got 34 leads in a single day and closed ₹16 lakh. Three funnels, step by step, with 6 free bonuses.', image: '/learn/og.jpg', priority: '0.8',
  ld: [crumbs([['Home', '/'], ['Learn', '/learn']])],
  html: '<h1>The 3-System Client Acquisition Blueprint</h1><p>How I got 34 leads in a single day and closed ₹16 lakh. Three systems (inbound, SEO and AEO content, structured outreach) plus an AI Master Playbook that works with Claude, ChatGPT and Gemini. ₹299 until 31 January 2027, then ₹1,999. The course opens when 50 students have joined.</p>',
})
pages.push({
  path: '/about', title: 'About CreatedByMohit', description: 'We solve business problems that nobody has rethought in 10 to 15 years. Meet the team and see how we work.', image: '/og/home.png', priority: '0.7',
  ld: [crumbs([['Home', '/'], ['About', '/about']])],
  html: '<h1>We solve business problems nobody has rethought in 10 to 15 years.</h1><p>Led by Mohit Pareek. We sit with you, see how the work really moves, and bring it up to date with today’s tools: websites, internal tools and automations built to production level.</p>',
})
pages.push({
  path: '/privacy', title: 'Privacy policy', description: 'What CreatedByMohit collects when you use this website, why, who sees it, and how to ask us to delete it.', image: '/og/home.png', priority: '0.3',
  ld: [crumbs([['Home', '/'], ['Privacy policy', '/privacy']])],
  html: '<h1>Privacy policy</h1><p>What we collect when you use this website, why, who handles it and how to ask us to delete it. Contact: ' + studio.EMAIL + '.</p>',
})
pages.push({
  path: '/terms', title: 'Terms of use and how we agree project work', description: 'The ground rules for using the CreatedByMohit website and how our project work is agreed.', image: '/og/home.png', priority: '0.3',
  ld: [crumbs([['Home', '/'], ['Terms of use', '/terms']])],
  html: '<h1>Terms of use</h1><p>The ground rules for using this website, and how project work is agreed in writing before it starts.</p>',
})
pages.push({
  path: '/blog', title: 'Insights: AI, design and business problem solving', description: 'Practical articles on AI automation, digital product design and fixing the operational problems that slow growing businesses down.', image: '/og/home.png', priority: '0.8', changefreq: 'weekly',
  ld: [crumbs([['Home', '/'], ['Insights', '/blog']]), { '@type': 'CollectionPage', name: 'Insights', url: `${SITE}/blog`, hasPart: posts.map(p => ({ '@type': 'Article', headline: p.title, url: `${SITE}/blog/${p.slug}` })) }],
  html: `<h1>Insights</h1>${ul(posts.map(p => `<a href="${SITE}/blog/${p.slug}">${esc(p.title)}</a>: ${esc(p.description)}`))}`,
})
for (const p of posts) {
  const image = p.cover ? p.cover.replace(/\.svg$/, '-og.png') : '/og/home.png'
  const url = `${SITE}/blog/${p.slug}`
  pages.push({
    path: `/blog/${p.slug}`, title: p.title, description: p.description, image, type: 'article', priority: '0.8', lastmod: p.date,
    ld: [
      {
        '@type': 'Article', headline: p.title, description: p.description, articleSection: p.category, inLanguage: 'en-IN',
        datePublished: p.date, dateModified: p.date, image: SITE + image, mainEntityOfPage: url, url,
        author: { '@type': 'Person', name: 'Mohit Pareek', url: studio.SOCIALS.find(s => s.label === 'LinkedIn')?.href },
        publisher: { '@id': ORG_ID },
      },
      crumbs([['Home', '/'], ['Insights', '/blog'], [p.title, `/blog/${p.slug}`]]),
    ],
    html: `<article><h1>${esc(p.title)}</h1><p><em>${esc(p.description)}</em></p>${mdToHtml(p.body)}</article>`,
  })
}
pages.push({
  path: '/work', title: 'Our work: websites, tools and automations', description: 'Websites, tools and automations we have built for businesses. Each one started with a problem, not a template.', image: '/og/home.png', priority: '0.7',
  ld: [crumbs([['Home', '/'], ['Work', '/work']])],
  html: '<h1>Our work</h1><ul>' + FEATURED.map(sl => WEBSITES.find(w => w.slug === sl)).filter(Boolean).map(w => `<li><a href="${SITE}/work/site/${w.slug}">${esc(w.title)}</a>: ${esc(w.category)}</li>`).join('') + '</ul>',
})
for (const w of WEBSITES) {
  pages.push({
    path: `/work/site/${w.slug}`, title: `${w.title}: ${w.category}`, description: `${w.description} ${w.what}`.slice(0, 300), image: '/og/home.png', priority: '0.5', noindex: !FEATURED.includes(w.slug),
    ld: [crumbs([['Home', '/'], ['Work', '/work'], [w.title, `/work/site/${w.slug}`]])],
    html: `<h1>${esc(w.title)}</h1><p>${esc(w.description)}</p><p>${esc(w.what)}</p><p><a href="${esc(w.url)}">Visit ${esc(w.domain)}</a></p>`,
  })
}

const rssHref = '<link rel="alternate" type="application/rss+xml" title="CreatedByMohit insights" href="/rss.xml" />'

// Search results show about 160 characters. Cut at a sentence end if there is one, else at a word.
function trimDesc(s, max = 160) {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  if (stop > 80) return cut.slice(0, stop + 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\u2014-]+$/, '') + '\u2026'
}

function render(pg) {
  pg = { ...pg, description: trimDesc(pg.description) }
  const url = SITE + (pg.path === '/' ? '/' : pg.path)
  const withBrand = `${pg.title} | ${BRAND}`
  const title = pg.path === '/' ? pg.title : (withBrand.length <= 60 ? withBrand : pg.title)
  const image = SITE + pg.image
  const set = (html, re, val) => (re.test(html) ? html.replace(re, val) : html.replace('</head>', `${val}\n</head>`))
  let out = template
  out = set(out, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
  out = set(out, /<meta name="description" content="[^"]*" ?\/?>/, `<meta name="description" content="${esc(pg.description)}" />`)
  out = set(out, /<link rel="canonical" href="[^"]*" ?\/?>/, `<link rel="canonical" href="${url}" />`)
  out = set(out, /<meta property="og:type" content="[^"]*" ?\/?>/, `<meta property="og:type" content="${pg.type ?? 'website'}" />`)
  out = set(out, /<meta property="og:title" content="[^"]*" ?\/?>/, `<meta property="og:title" content="${esc(pg.title)}" />`)
  out = set(out, /<meta property="og:description" content="[^"]*" ?\/?>/, `<meta property="og:description" content="${esc(pg.description)}" />`)
  out = set(out, /<meta property="og:url" content="[^"]*" ?\/?>/, `<meta property="og:url" content="${url}" />`)
  out = set(out, /<meta property="og:image" content="[^"]*" ?\/?>/, `<meta property="og:image" content="${image}" />`)
  out = out.replace(/<meta name="robots"[^>]*>\s*/g, '')
  out = set(out, /<meta name="twitter:card" content="[^"]*" ?\/?>/, '<meta name="twitter:card" content="summary_large_image" />')
  const extra = [
    `<meta property="og:site_name" content="${BRAND}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:title" content="${esc(pg.title)}" />`,
    `<meta name="twitter:description" content="${esc(pg.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
    rssHref,
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': pg.ld })}</script>`,
  ].join('\n')
  out = out.replace('</head>', `${extra}\n</head>`)
  // Mark the tags the app also manages, so react-helmet takes them over instead of adding a second copy.
  out = out.replace(/<(meta (?:name="description"|property="og:(?:type|title|description|url|image)"|name="twitter:(?:card|title|description|image)")|link rel="canonical")/g, '<$1 data-rh="true"')
  out = out.replace('<div id="root"></div>', `<div id="root"></div>\n<noscript><main>${pg.html}</main></noscript>`)
  return out
}

for (const pg of pages) {
  if (pg.path === '/') continue
  const dir = join(DIST, pg.path)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  let out = render(pg)
  if (pg.noindex) out = out.replace(/<meta name="robots"[^>]*>/g, '<meta name="robots" content="noindex, follow" />')
  writeFileSync(join(dir, 'index.html'), out)
}
writeFileSync(join(DIST, 'index.html'), render(pages[0]))

// A real 404 page: Vercel serves dist/404.html with status 404 for any address that is not a built page.
{
  const nf = pages[0]
  let html = render({ ...nf, path: '/404', title: 'Page not found', description: 'That page does not exist.', html: '<h1>This page isn’t here.</h1><p><a href="' + SITE + '">Go to the homepage</a></p>', ld: [] })
  html = html.replace(/<meta name="robots"[^>]*>/g, '<meta name="robots" content="noindex, follow" />').replace(/<link rel="canonical"[^>]*>\s*/g, '')
  writeFileSync(join(DIST, '404.html'), html)
}

// Private tool pages (link builder, storyboard): real files so a direct visit works, but noindex and not in the sitemap.
for (const [path, title, description] of [['/links', 'Link builder for tagged links', 'Tagged links for outreach, social and ads.'], ['/storyboard', 'Storyboard scenes for outreach', 'Reusable scene components for outreach visuals.']]) {
  let html = render({ ...pages[0], path, title, description, html: `<h1>${title}</h1>`, ld: [] })
  html = html.replace(/<meta name="robots"[^>]*>/g, '<meta name="robots" content="noindex, nofollow" />').replace(/<link rel="canonical"[^>]*>\s*/g, '')
  mkdirSync(join(DIST, path.slice(1)), { recursive: true })
  writeFileSync(join(DIST, path.slice(1), 'index.html'), html)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
  .filter(p => !p.noindex)
  .map(p => `  <url>\n    <loc>${SITE}${p.path === '/' ? '/' : p.path}</loc>\n    <lastmod>${p.lastmod ?? today}</lastmod>\n    <changefreq>${p.changefreq ?? 'monthly'}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`)
  .join('\n')}\n</urlset>\n`
writeFileSync(join(DIST, 'sitemap.xml'), sitemap)

const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>${BRAND} insights</title>\n<link>${SITE}/blog</link>\n<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />\n<description>Practical articles on AI automation, design and fixing the operational problems that slow businesses down.</description>\n<language>en-in</language>\n${posts
  .map(p => `<item>\n<title>${esc(p.title)}</title>\n<link>${SITE}/blog/${p.slug}</link>\n<guid>${SITE}/blog/${p.slug}</guid>\n<pubDate>${rfc822(p.date)}</pubDate>\n<category>${esc(p.category)}</category>\n<description>${esc(p.description)}</description>\n</item>`)
  .join('\n')}\n</channel>\n</rss>\n`
writeFileSync(join(DIST, 'rss.xml'), rss)

const llms = `# ${BRAND}

> A professional team of designers and builders who know today’s tools, and what to build and what not to. We find what slows your business down and build the fix: websites, tools and automations. Free 30-minute problem call. Projects start from ₹1 lakh. Everything we build is owned by the client.

## Pages
- [Home](${SITE}/): what we build, how a project works, pricing and FAQ
- [Book a 30-minute problem call](${SITE}/booking): the first step, free
- [Free checklist: where do your hours go?](${SITE}/checklist): five places to find lost time
- [Case study: built around how the team works](${SITE}/case-study): why a custom admin won for one team
- [Insights](${SITE}/blog): articles on AI, design and business problem solving

## Articles
${posts.map(p => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`).join('\n')}

## Work
${WEBSITES.filter(w => FEATURED.includes(w.slug)).map(w => `- [${w.title}](${SITE}/work/site/${w.slug}): ${w.category}, ${w.industry}`).join('\n')}

## Contact
- Email: ${studio.EMAIL}
- WhatsApp: +91 63506 66858
- Location: Jaipur, Rajasthan, India

## Optional
- [Full text of every article](${SITE}/llms-full.txt)
- [Sitemap](${SITE}/sitemap.xml)
- [RSS](${SITE}/rss.xml)
`
writeFileSync(join(DIST, 'llms.txt'), llms)

const llmsFull = `# ${BRAND}: full text\n\n${HOME_DESC}\n\nFacts: ${home.FACTS.map(f => `${f.v} ${f.l}`).join('; ')}.\n\n## Frequently asked questions\n\n${home.FAQ.map(f => `### ${f.q}\n${f.a}`).join('\n\n')}\n\n## Articles\n\n${posts
  .map(p => `### ${p.title}\nURL: ${SITE}/blog/${p.slug}\nPublished: ${p.date}\nCategory: ${p.category}\n\n${mdToText(p.body)}`)
  .join('\n\n---\n\n')}\n`
writeFileSync(join(DIST, 'llms-full.txt'), llmsFull)

console.log(`seo build: ${pages.length} pages, ${posts.length} articles, sitemap, rss, llms.txt`)
