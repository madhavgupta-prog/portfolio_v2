/** Minimal scroll-to-top button (bottom-right). */
export function ScrollToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-pill border border-line bg-surface text-text-muted hover:text-brand-green"
    >
      ↑
    </button>
  )
}
