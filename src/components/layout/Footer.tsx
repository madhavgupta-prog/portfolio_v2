import { SOCIAL_LINKS } from '../../lib/social'

/**
 * Footer — minimal: tagline, social links, © line.
 * The visit/like counters (previously stubbed in localStorage) were removed
 * from the product (owner decision, Part 4 pass) — no counting logic remains.
 */
export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3">
          <p className="max-w-xs font-body text-sm text-text-muted">
            Thanks for stopping by — built with curiosity, and a lot of coffee.
          </p>
          <nav aria-label="Footer social links" className="flex gap-4">
            {SOCIAL_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith('http') ? '_blank' : undefined}
                rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
                aria-label={l.label}
                className="font-mono text-[11px] uppercase tracking-wider text-text-muted transition-colors duration-300 hover:-translate-y-0.5 hover:text-brand-mint"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>

        <p className="font-body text-xs text-text-muted/70">
          © {new Date().getFullYear()} Madhav Gupta
        </p>
      </div>
    </footer>
  )
}
