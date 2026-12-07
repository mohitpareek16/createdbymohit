// Builds one readable page of every article waiting for approval, so it can be read without opening code.
//   node scripts/review-page.mjs out.html "content/blog/a.md|https://github.com/.../pull/29" "path|pr-url" ...
// Each argument is an article file, then a pipe, then its pull request link.
import { readFileSync, writeFileSync } from 'node:fs'
import { esc, mdToHtml, SITE } from './lib/content.mjs'

const [out, ...items] = process.argv.slice(2)
if (!out || !items.length) { console.error('usage: review-page.mjs out.html "file.md|pr-url" ...'); process.exit(2) }

function parse(path) {
  const raw = readFileSync(path, 'utf8')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const meta = {}
  for (const l of (m ? m[1] : '').split('\n')) {
    const k = l.match(/^(\w+):\s*(.*)$/)
    if (k) meta[k[1]] = k[2].replace(/\s+#.*$/, '').replace(/^"|"$/g, '')
  }
  return { meta, body: (m ? m[2] : raw).trim(), slug: path.split('/').pop().replace(/\.md$/, '') }
}

const arts = items.map(i => { const [p, pr] = i.split('|'); return { ...parse(p), pr } })
const cards = arts.map((a, n) => {
  const words = a.body.split(/\s+/).filter(Boolean).length
  return `<article id="a${n + 1}">
<header>
<p class="k">${esc(a.meta.category || '')} · ${esc(a.meta.readTime || '')} · ${words} words · ${esc(a.meta.date || '')}</p>
<h2>${esc(a.meta.title)}</h2>
<p class="d">${esc(a.meta.description || '')}</p>
<p class="m"><a href="${esc(a.pr || '#')}">Pull request</a> · Goes live at <b>${SITE}/blog/${esc(a.slug)}</b> once approved</p>
</header>
<div class="body">${mdToHtml(a.body)}</div>
</article>`
}).join('\n')

const toc = arts.map((a, n) => `<li><a href="#a${n + 1}">${esc(a.meta.title)}</a></li>`).join('')
const page = `<title>Articles To Approve</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#FFFFFF;--bg2:#F5F5F4;--ink:#0B0C0C;--ink2:#3D4040;--mut:#6B6F6F;--line:#E4E4E1;--acc:#15803D;--acc-ink:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#08090A;--bg2:#121415;--ink:#F3F4F3;--ink2:#B6BEBA;--mut:#8E9894;--line:#252829;--acc:#4ADE80;--acc-ink:#03140A;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#08090A;--bg2:#121415;--ink:#F3F4F3;--ink2:#B6BEBA;--mut:#8E9894;--line:#252829;--acc:#4ADE80;--acc-ink:#03140A;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:400 17px/1.7 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:40px 96px}
main{max-width:720px;margin:0 auto}
h1{font-size:clamp(30px,6vw,46px);line-height:1.05;letter-spacing:-.03em;margin:0 0 14px;text-wrap:balance}
h2{font-size:clamp(26px,5vw,38px);line-height:1.1;letter-spacing:-.025em;margin:0 0 10px;text-wrap:balance}
h3{font-size:20px;margin:28px 0 6px}
.how{margin:0 0 28px;padding:16px 18px;border-radius:14px;background:var(--bg2);color:var(--ink2);font-size:16px}
.how b{color:var(--ink)}
.toc{margin:0 0 8px;padding-left:20px;color:var(--ink2)} .toc a{color:var(--acc)}
article{margin-top:56px;padding-top:36px;border-top:1px solid var(--line)}
.k{color:var(--mut);font-size:14px;margin:0 0 10px} .d{color:var(--ink2);font-size:19px;margin:0 0 12px} .m{font-size:14px;color:var(--mut);margin:0 0 28px;overflow-wrap:anywhere}
a{color:var(--acc)}
.body h2{font-size:26px;margin:36px 0 8px} .body p{margin:0 0 16px} .body ul,.body ol{padding-left:22px;margin:0 0 18px} .body li{margin-bottom:6px} .body code{background:var(--bg2);padding:1px 5px;border-radius:4px}
</style>
<main>
<h1>Articles to approve</h1>
<p class="how"><b>To publish one:</b> read it here, then reply <b>approve</b> in the chat (or name the article). To change something, say what and I will edit it and send it again. Nothing goes live until you approve.</p>
<ol class="toc">${toc}</ol>
${cards}
</main>`
writeFileSync(out, page)
console.log(`wrote ${out}: ${arts.length} articles`)
