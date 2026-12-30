/** Footer shell — nav, socials, counters and wordmark land in Phase 8. */
export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <p className="font-body text-sm text-text-muted">
          © {new Date().getFullYear()} Madhav Gupta
        </p>
        <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Footer counters &amp; socials — Phase 8
        </p>
      </div>
    </footer>
  )
}
