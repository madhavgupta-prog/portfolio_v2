import { useState } from 'react'
import { SOCIAL_LINKS } from '../../lib/social'

function readVisits(): number {
  try {
    if (!sessionStorage.getItem('visited')) {
      sessionStorage.setItem('visited', '1')
      const v = (Number(localStorage.getItem('visits')) || 0) + 1
      localStorage.setItem('visits', String(v))
    }
    return Number(localStorage.getItem('visits')) || 0
  } catch {
    return 0
  }
}

function readLikes(): number {
  try {
    return Number(localStorage.getItem('likes')) || 0
  } catch {
    return 0
  }
}

function readLiked(): boolean {
  try {
    return localStorage.getItem('liked') === '1'
  } catch {
    return false
  }
}

/**
 * Footer — socials, closing line, persisted visit/like counters.
 * COUNTERS ARE STUBBED: TRD §2 names Supabase (atomic RPC + per-browser
 * like via localStorage) but no backend is wired in the codebase yet, so the
 * counts live in localStorage only (clearly marked NOT persisted server-side).
 * Flagged as an open question in PROGRESS.md.
 */
export function Footer() {
  // Lazy initialisers read localStorage once at mount (no effect needed).
  const [visits] = useState(readVisits)
  const [likes, setLikes] = useState(readLikes)
  const [liked, setLiked] = useState(readLiked)

  const like = () => {
    if (liked) return
    try {
      const l = (Number(localStorage.getItem('likes')) || 0) + 1
      localStorage.setItem('likes', String(l))
      localStorage.setItem('liked', '1')
      setLikes(l)
      setLiked(true)
    } catch {
      /* ignore */
    }
  }

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <p className="font-display text-lg font-semibold text-text">Madhav Gupta</p>
          <p className="max-w-xs font-body text-sm text-text-muted">
            Thanks for stopping by — built with curiosity, and a lot of coffee.
          </p>
          <nav aria-label="Footer social links" className="mt-2 flex gap-4">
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

        <div className="flex flex-col items-start gap-3 md:items-end">
          {/* Counters — STUBBED (localStorage only, not persisted server-side) */}
          <div className="flex items-center gap-4 font-mono text-xs text-text-muted">
            <span>
              <span className="text-text">{visits}</span> visit{visits === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={like}
              disabled={liked}
              aria-pressed={liked}
              className={`flex items-center gap-1.5 rounded-pill border px-3 py-1.5 transition-colors duration-300 ${liked
                  ? 'border-brand-green/60 text-brand-green'
                  : 'border-line text-text-muted hover:border-brand-green/50 hover:text-brand-green'
                } disabled:cursor-default`}
            >
              <span aria-hidden>{liked ? '♥' : '♡'}</span>
              <span>{likes}</span>
              <span className="sr-only">{liked ? 'Liked' : 'Like this site'}</span>
            </button>
          </div>
          <p className="font-body text-xs text-text-muted/70">
            © {new Date().getFullYear()} Madhav Gupta
          </p>
        </div>
      </div>
    </footer>
  )
}
