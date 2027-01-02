// One-off: recompress certificate images to WebP at their rendered size
// (~380px wide → 760px for 2x DPR), quality tuned, into public/certificates/.
// Usage: node scripts/recompress-certs.mjs  (needs: npm i -D sharp)
import sharp from 'sharp'
import { readdirSync, writeFileSync, unlinkSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'public/certificates'
const MAX_W = 760 // 2x of the 380px render width

for (const f of readdirSync(dir)) {
  if (!f.endsWith('.png')) continue
  const src = join(dir, f)
  const out = src.replace(/\.png$/, '.webp')
  const pngKB = (statSync(src).size / 1024).toFixed(0)
  const meta = await sharp(src).metadata()
  const w = Math.min(meta.width, MAX_W)
  let q = 82
  let buf
  for (;;) {
    buf = await sharp(src)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: q, effort: 6 })
      .toBuffer()
    if (buf.length < 80_000 || q <= 58) break
    q -= 8
  }
  writeFileSync(out, buf)
  unlinkSync(src)
  console.log(
    `${f}: ${meta.width}x${meta.height} ${pngKB}KB png -> ${w}x${Math.round((w / meta.width) * meta.height)} q${q} ${(buf.length / 1024).toFixed(0)}KB webp`,
  )
}
