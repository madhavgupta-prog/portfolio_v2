// One-shot: recompress public/avatar.webp to <=200KB, keep alpha + dimensions.
// Run: node scripts/recompress-avatar.mjs
import sharp from 'sharp'
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs'

const src = 'public/avatar.webp'
const backup = 'design-src/avatar-original.webp'

mkdirSync('design-src', { recursive: true })
writeFileSync(backup, readFileSync(src))
console.log('original saved to', backup, statSync(backup).size, 'bytes')

const meta = await sharp(src).metadata()
console.log('source:', meta.width, 'x', meta.height, 'alpha:', meta.hasAlpha)

// Binary-search quality for <=200KB with alpha intact, same dimensions.
let lo = 20, hi = 90, best = null
while (lo <= hi) {
  const q = Math.floor((lo + hi) / 2)
  const buf = await sharp(src)
    .webp({ quality: q, alphaQuality: Math.max(50, q - 10), effort: 6, lossless: false })
    .toBuffer()
  if (buf.length <= 200 * 1024) {
    best = { q, buf }
    lo = q + 1
  } else {
    hi = q - 1
  }
}
if (!best) {
  console.error('could not reach 200KB even at q20')
  process.exit(1)
}
// Windows: the dev server may hold the destination open — write temp, swap.
const tmp = src + '.tmp'
writeFileSync(tmp, best.buf)
try {
  const { renameSync, unlinkSync } = await import('node:fs')
  try {
    renameSync(tmp, src)
  } catch {
    unlinkSync(src)
    renameSync(tmp, src)
  }
} catch (e) {
  console.error('swap failed:', e)
  process.exit(1)
}
const out = await sharp(src).metadata()
console.log(`written: q${best.q}, ${best.buf.length} bytes (${(best.buf.length / 1024).toFixed(0)} KB), ${out.width}x${out.height}, alpha: ${out.hasAlpha}`)
