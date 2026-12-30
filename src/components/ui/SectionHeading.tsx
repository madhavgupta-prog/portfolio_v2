import type { ReactNode } from 'react'

/** Section heading: mono kicker + display title. */
export function SectionHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-10">
      <p className="font-mono text-xs uppercase tracking-widest text-brand-teal">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold md:text-4xl">{title}</h2>
      {children}
    </div>
  )
}
