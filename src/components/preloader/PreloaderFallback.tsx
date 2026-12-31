/** CSS-only ghost logo (Design §2 fallback) — static gradient strokes. */
export function PreloaderFallback() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-preload"
    >
      <svg viewBox="-1.75 -1.65 3.5 3.2" width="160" height="146" aria-hidden>
        <g fill="none" stroke="url(#ghost-grad)" strokeWidth="0.23" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <linearGradient id="ghost-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1F8291" />
              <stop offset="1" stopColor="#52EB9C" />
            </linearGradient>
          </defs>
          <path d="M 1.45 1.25 L 1.45 -1.35 L 0.2379 -0.5977 Q 0 -0.45 -0.2379 -0.5977 L -1.4160 -1.3289 Q -1.45 -1.35 -1.4500 -1.3100 L -1.45 1.25" />
          <path d="M 0 -0.45 L 0.6303 -0.0497 Q 0.74 0.02 0.7400 0.1500 Q 0.74 0.28 0.6100 0.2800 L -0.3100 0.2800 Q -0.55 0.28 -0.5500 0.5200 L -0.5500 1.0300 Q -0.55 1.25 -0.3300 1.2500 L 0.3400 1.2500 Q 0.56 1.25 0.5600 1.0300 L 0.5600 0.9000 Q 0.56 0.72 0.3800 0.7200 L -0.02 0.72" />
        </g>
      </svg>
    </div>
  )
}
