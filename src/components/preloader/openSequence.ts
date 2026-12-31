import { gsap } from 'gsap'

/**
 * "Open" phase (Design §2, 3.5–4.7 s): loader bg fades / curtain parts and
 * the page underneath is revealed. The WebGL logo's flight to the navbar is
 * handled by the Preloader (unproject → tween); this module owns the DOM side.
 */
export function runOpenSequence(loaderEl: HTMLElement, onDone: () => void): () => void {
  const tl = gsap.timeline({ onComplete: onDone })
  tl.to(loaderEl, { opacity: 0, duration: 0.8, ease: 'power2.inOut' }).set(loaderEl, {
    visibility: 'hidden',
    pointerEvents: 'none',
  })
  return () => {
    tl.kill()
    gsap.set(loaderEl, { clearProps: 'all' })
  }
}
