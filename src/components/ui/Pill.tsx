import type { ReactNode } from 'react'

/** Small pill label (tags, chips, badges). */
export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-pill border border-line px-3 py-1 font-mono text-xs text-text-muted">
      {children}
    </span>
  )
}
