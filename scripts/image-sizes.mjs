// Reads the pixel size of every image in public/blog and writes src/data/image-sizes.json,
// so article images can be given width and height (stops the page jumping as they load).
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, extname } from 'node:path'

function size(buf, ext) {
  if (ext === '.png') return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }
  if (ext === '.webp') {
    const k = buf.toString('ascii', 12, 16)
    if (k === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) }
    if (k === 'VP8L') { const b = buf.readUInt32LE(21); return { w: 1 + (b & 0x3fff), h: 1 + ((b >> 14) & 0x3fff) } }
    if (k === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff }
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    let i = 2
    while (i < buf.length) {
      if (buf[i] !== 0xff) { i++; continue }
      const m = buf[i + 1]
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) }
      i += 2 + buf.readUInt16BE(i + 2)
    }
  }
  return null
}

const out = {}
const walk = dir => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) { walk(p); continue }
    const s = size(readFileSync(p), extname(f).toLowerCase())
    if (s && s.w > 0 && s.h > 0) out['/' + p.replace(/^public\//, '')] = s
  }
}
walk('public/blog')
mkdirSync('src/data', { recursive: true })
writeFileSync('src/data/image-sizes.json', JSON.stringify(out, null, 1) + '\n')
console.log(`image sizes: ${Object.keys(out).length} images`)
