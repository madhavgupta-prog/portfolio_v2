import { hasWebGL } from './webgl'

export const INTRO_SEEN_KEY = 'introSeen'

/** Same gating the Preloader uses — evaluated once, before first paint. */
export function introWillPlay(): boolean {
  try {
    if (sessionStorage.getItem(INTRO_SEEN_KEY) === '1') return false
  } catch {
    /* storage blocked → play it */
  }
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return hasWebGL()
}

/** Dev-only replay: ?intro=1 clears the session flag. Stripped from prod builds. */
export function shouldForceReplay(): boolean {
  if (import.meta.env.DEV) {
    try {
      return new URLSearchParams(window.location.search).get('intro') === '1'
    } catch {
      /* ignore */
    }
  }
  return false
}

export function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    /* ignore */
  }
}
