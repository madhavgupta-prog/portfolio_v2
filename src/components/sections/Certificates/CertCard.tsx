import { useState } from 'react'
import type { Certificate } from '../../../data/certificates'

/**
 * One conveyor card: certificate image only, or a gradient placeholder with
 * initials when no file exists (owner: no on-card text for now — captions
 * return when content is finalised; the sr-only list carries the info).
 */
export function CertCard({ cert }: { cert: Certificate }) {
  const [imgOk, setImgOk] = useState(true)
  const initials = cert.title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <article className="w-[300px] shrink-0 overflow-hidden rounded-card border-line bg-surface md:w-[380px]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[linear-gradient(135deg,#0a201d,#0d2b26_55%,#123a30)]">
        {imgOk && cert.imageSrc ? (
          <img
            src={cert.imageSrc}
            alt=""
            width={1200}
            height={900}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center font-display text-5xl font-bold tracking-tight text-transparent opacity-40"
            style={{ WebkitTextStroke: '1.5px #3DB9AC' }}
          >
            {initials}
          </span>
        )}
      </div>
    </article>
  )
}
