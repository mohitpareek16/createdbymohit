// Screenshots every live project in src/data/websites.ts into public/work/<slug>.png.
// Convert to webp afterwards: for f in public/work/*.png; do ffmpeg -i "$f" -vf scale=960:-1 -c:v libwebp -quality 70 "${f%.png}.webp" && rm "$f"; done
// Then list the slugs in src/data/shots.ts.
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('src/data/websites.ts','utf8');
const items = [...src.matchAll(/slug: '([^']+)'[\s\S]*?url: '([^']+)'/g)].map(m => ({ slug: m[1], url: m[2] }));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36' });
  for (const it of items) {
    const p = await ctx.newPage();
    try {
      await p.goto(it.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p.waitForTimeout(6000);
      await p.screenshot({ path: `public/work/${it.slug}.png`, type: "png" });
      console.log('ok', it.slug, await p.title());
    } catch (e) { console.log('fail', it.slug, e.message.split('\n')[0]); }
    await p.close();
  }
  await b.close();
})();
