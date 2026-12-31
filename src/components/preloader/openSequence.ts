import { gsap } from 'gsap'

/**
 * "Open" phase (Design §2, 3.5–4.7 s): the loader *background* fades first so
 * the page shows through, but the WebGL canvas (with the flying logo) stays
 * opaque until the logo has nearly reached the navbar slot, then fades out
 * quickly — the navbar's own logo sits exactly under the landing spot, so the
 * swap is seamless. Total ≈ 1.2 s.
 */
export function runOpenSequence(
  loaderEl: HTMLElement,
  canvasEl: HTMLElement | null,
  onDone: () => void,
): () => void {
  const tl = gsap.timeline({ onComplete: onDone })
  // Curtain: loader background reveals the page underneath (0–0.8 s).
  tl.to(loaderEl, { backgroundColor: 'rgba(19,44,47,0)', duration: 0.8, ease: 'power2.inOut' }, 0)
  if (canvasEl) {
    // Logo flight is visible against the revealed page, then the canvas
    // fades as the logo lands on the navbar slot (0.75–1.2 s).
    tl.to(canvasEl, { opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.75)
  }
  // The skip button goes with the background.
  const button = loaderEl.querySelector('button')
  if (button) tl.to(button, { opacity: 0, duration: 0.3 }, 0)
  tl.set(loaderEl, { visibility: 'hidden', pointerEvents: 'none' })
  return () => {
    tl.kill()
    gsap.set(loaderEl, { clearProps: 'all' })
  }
}
