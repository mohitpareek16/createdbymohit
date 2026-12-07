// Tells Bing and other IndexNow search engines that pages are new or changed. No account needed.
// The key file is public/e01d44ccee6930e7bfefc911d7df3b0c.txt, served at https://createdbymohit.com/e01d44ccee6930e7bfefc911d7df3b0c.txt.
//   node scripts/indexnow.mjs                       every URL in dist/sitemap.xml
//   node scripts/indexnow.mjs /blog/my-article      only these paths
// Run it after a deploy is live, not before: the engines fetch the key file to check it.
import { readFileSync } from 'node:fs'

const HOST = 'createdbymohit.com'
const KEY = 'e01d44ccee6930e7bfefc911d7df3b0c'
const args = process.argv.slice(2)
let urls
if (args.length) urls = args.map(a => (a.startsWith('http') ? a : `https://${HOST}${a.startsWith('/') ? a : '/' + a}`))
else urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])

const res = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
})
console.log(`IndexNow: ${urls.length} URLs, HTTP ${res.status}${res.status === 200 || res.status === 202 ? ' (accepted)' : ''}`)
if (![200, 202].includes(res.status)) process.exit(1)
