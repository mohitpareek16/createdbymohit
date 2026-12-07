// Tells Bing and other IndexNow search engines that pages are new or changed. No account needed.
// The key file is public/e01d44ccee6930e7bfefc911d7df3b0c.txt, served at https://createdbymohit.com/e01d44ccee6930e7bfefc911d7df3b0c.txt.
//   node scripts/indexnow.mjs                       every URL in dist/sitemap.xml
//   node scripts/indexnow.mjs /blog/my-article      only these paths
// Run it after a deploy is live, not before: the engines fetch the key file to check it.
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const HOST = 'createdbymohit.com'
const KEY = 'e01d44ccee6930e7bfefc911d7df3b0c'
const args = process.argv.slice(2)
let urls
if (args.length) urls = args.map(a => (a.startsWith('http') ? a : `https://${HOST}${a.startsWith('/') ? a : '/' + a}`))
else urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])

// curl, not fetch: it honours the proxy settings that cloud sessions and many CI runners use.
const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls })
const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '30', '-H', 'content-type: application/json; charset=utf-8', '-d', body, 'https://api.indexnow.org/IndexNow'], { encoding: 'utf8' })
const status = Number(r.stdout) || 0
console.log(`IndexNow: ${urls.length} URLs, HTTP ${status}${[200, 202].includes(status) ? ' (accepted)' : ''}`)
if (![200, 202].includes(status)) process.exit(1)
