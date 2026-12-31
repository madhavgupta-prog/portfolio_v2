import { hasWebGL } from './webgl'
import { introDebug } from './debug'

export const INTRO_SEEN_KEY = 'introSeen'

/** Same gating the Preloader uses — evaluated once, before first paint. */
export function introWillPlay(): boolean {
  const mode = introReplayMode()
  const force = mode === 'force'
  if (!force) {
    try {
      if (sessionStorage.getItem(INTRO_SEEN_KEY) === '1') {
        introDebug('skip: seen this session')
        return false
      }
    } catch {
      /* storage blocked → play it */
    }
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      introDebug('skip: prefers-reduced-motion')
      return false
    }
  }
  if (!hasWebGL()) {
    introDebug('skip: no WebGL', force ? '(forced — falling back anyway)' : '')
    return false
  }
  introDebug('play', force ? '(forced via ?intro=force)' : '(normal)')
  return true
}

export function introReplayMode(): 'none' | 'replay' | 'force' {
  if (import.meta.env.DEV) {
    try {
      const v = new URLSearchParams(window.location.search).get('intro')
      if (v === 'force') return 'force'
      if (v === '1') return 'replay'
    } catch {
      /* ignore */
    }
  }
  return 'none'
}

export function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    /* ignore */
  }
}
