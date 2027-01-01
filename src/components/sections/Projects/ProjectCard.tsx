import type { Project } from '../../../data/projects'

const CAT_LABEL: Record<Project['category'], string> = {
  'core-iot': 'Core/IoT',
  tech: 'Tech',
  analytical: 'Analytical',
  'also-built': 'Also built',
}

const STATUS_STYLE: Record<Project['status'], string> = {
  Done: 'border-brand-green/40 text-brand-green',
  Ongoing: 'border-brand-teal/40 text-brand-teal',
  Learning: 'border-line text-text-muted',
  TBD: 'border-line text-text-muted',
}

/**
 * Project card. Cover = name-only placeholder (brand gradient + initials)
 * until real WebP covers arrive. Button: GitHub (new tab) if a repo URL
 * exists, else inert "Know more" (aria-disabled, "Coming soon" tooltip).
 */
export function ProjectCard({ project }: { project: Project }) {
  // Category accent token (Part 2 theming). Undefined for 'also-built' →
  // the card stays neutral.
  const ACCENT_VAR: Record<Project['category'], string | undefined> = {
    'core-iot': 'var(--color-cat-core)',
    tech: 'var(--color-cat-tech)',
    analytical: 'var(--color-cat-analytical)',
    'also-built': undefined,
  }
  const accentVar = ACCENT_VAR[project.category]
  const initials = project.title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
  const visibleTags = project.stack.slice(0, 4)
  const extra = project.stack.length - visibleTags.length

  return (
    <article
      data-project-card
      data-category={project.category}
      style={accentVar ? ({ '--cat-accent': accentVar } as React.CSSProperties) : undefined}
      className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors duration-300 hover:border-[color:var(--cat-accent,var(--color-brand-green))]/40"
    >
      {/* Gradient border sweep (transform-only, rotating conic pseudo-layer) */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-px z-20 rounded-card opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'conic-gradient(from var(--sweep, 0deg), transparent 0deg, rgba(65,223,151,0.7) 60deg, transparent 140deg)',
          animation: 'sweep 2.4s linear infinite',
          mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          padding: 1,
        }}
      />

      {/* Cover: name-only placeholder (initials only — the title lives in the body) */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[linear-gradient(135deg,#0a201d,#0d2b26_55%,#123a30)]">
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center font-display text-6xl font-bold tracking-tight text-transparent opacity-40 transition-transform duration-500 group-hover:scale-106"
          style={{ WebkitTextStroke: '1.5px #3DB9AC' }}
        >
          {initials}
        </span>
        {/* View chip slides up on hover */}
        <span className="absolute right-3 top-3 translate-y-2 rounded-pill bg-brand-green px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-bg opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View →
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span className="rounded-pill border border-[color:var(--cat-accent,var(--color-brand-teal))]/50 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[color:var(--cat-accent,var(--color-brand-teal))]">
            {CAT_LABEL[project.category]}
          </span>
          <span
            className={`rounded-pill border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest ${STATUS_STYLE[project.status]}`}
          >
            {project.status}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold text-text">{project.title}</h3>
        <p className="text-sm leading-relaxed text-text-muted">{project.oneLiner}</p>

        {(project.outcome || project.role) && (
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-pill bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-text-muted">
              {project.role}
            </span>
            {project.extraChips?.map((c) => (
              <span
                key={c}
                className="rounded-pill bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-text-muted"
              >
                {c}
              </span>
            ))}
            {project.outcome && (
              <span className="rounded-pill bg-brand-green/10 px-2.5 py-0.5 font-mono text-[10px] text-brand-green">
                {project.outcome}
              </span>
            )}
          </div>
        )}

        {visibleTags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
            {visibleTags.map((t) => (
              <li key={t} className="rounded-pill border border-line px-2 py-0.5 font-mono text-[10px] text-text-muted">
                {t}
              </li>
            ))}
            {extra > 0 && (
              <li className="rounded-pill border border-line px-2 py-0.5 font-mono text-[10px] text-text-muted">
                +{extra}
              </li>
            )}
          </ul>
        )}

        <div className="mt-auto pt-2">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-pill border border-brand-green/50 px-4 py-1.5 font-body text-sm text-brand-green transition-colors duration-300 hover:bg-brand-green hover:text-bg"
            >
              GitHub <span aria-hidden>↗</span>
            </a>
          ) : (
            <span
              role="button"
              tabIndex={0}
              aria-disabled="true"
              title="Coming soon"
              className="inline-flex cursor-default items-center gap-1.5 rounded-pill border border-line px-4 py-1.5 font-body text-sm text-text-muted opacity-70"
            >
              Know more <span aria-hidden>→</span>
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
