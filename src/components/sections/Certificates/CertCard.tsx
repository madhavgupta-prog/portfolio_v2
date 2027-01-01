import { useState } from 'react'
import type { Certificate } from '../../../data/certificates'

/**
 * One conveyor card: certificate image, or a clean gradient placeholder while
 * the real file isn't in place yet (no broken images). Caption printed on the
 * card — there is no separate "active card" caption in the conveyor design.
 */
export function CertCard({ cert }: { cert: Certificate }) {
  const [imgOk, setImgOk] = useState(true)
  const initials = cert.title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <article className="w-[300px] shrink-0 overflow-hidden rounded-card border border-line bg-surface md:w-[380px]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[linear-gradient(135deg,#0a201d,#0d2b26_55%,#123a30)]">
        {imgOk && cert.imageSrc ? (
          <img
            src={cert.imageSrc}
            alt={`${cert.title} — certificate`}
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
      <div className="p-4">
        <h3 className="font-display text-sm font-semibold leading-snug text-text">{cert.title}</h3>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-text-muted">
          {cert.issuer} · {cert.date}
        </p>
      </div>
    </article>
  )
}
