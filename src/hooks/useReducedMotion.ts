import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

let cached = false
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  if (!cached) {
    const mq = window.matchMedia(QUERY)
    mq.addEventListener('change', notify)
    cached = true
  }
  return () => listeners.delete(cb)
}

function notify() {
  listeners.forEach((l) => l())
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches
}

/** True when the user prefers reduced motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
