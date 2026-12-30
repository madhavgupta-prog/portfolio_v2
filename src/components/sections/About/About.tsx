import { SectionHeading } from '../../ui/SectionHeading'

/** Placeholder About — scrub-highlighted text + skills row land in Phase 4. */
export function About() {
  return (
    <section id="about" className="mx-auto max-w-4xl px-4 py-24">
      <SectionHeading kicker="About" title="From full-stack to AI engineer" />
      <p className="text-text-muted">
        About section content — Phase 4.
      </p>
    </section>
  )
}
