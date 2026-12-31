import type { JourneyItem } from '../../../data/journey'

/** Journey node card: mono period, title, summary, inert "Know more" button. */
export function JourneyCard({ item }: { item: JourneyItem }) {
  return (
    <div
      data-card
      className="rounded-card border border-line bg-[#0A1614] p-5 shadow-[0_0_0_4px_var(--color-bg)] transition-colors duration-300 hover:border-brand-green/40"
    >
      <p className="font-mono text-[11px] uppercase tracking-widest text-brand-teal">
        {item.period}
      </p>
      <h3 className="mt-1.5 font-display text-lg font-semibold text-text">{item.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">{item.summary}</p>
      <span
        role="button"
        tabIndex={0}
        aria-disabled="true"
        title="Coming soon"
        className="mt-3 inline-flex cursor-default items-center gap-1 rounded-pill border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-text-muted opacity-70"
      >
        Know more <span aria-hidden>→</span>
      </span>
    </div>
  )
}
