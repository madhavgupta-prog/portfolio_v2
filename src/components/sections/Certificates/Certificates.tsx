import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { CERTIFICATES } from '../../../data/certificates'
import { CertCard } from './CertCard'

const SPEED_PX_PER_S = 42 // slow, readable conveyor speed

/**
 * Certificates — endless horizontal conveyor (Phase 7, owner spec):
 * one direction, constant speed, no hover/focus/drag/arrow interaction, no
 * centred-card scaling. The card list is duplicated to make the wrap
 * seamless; the duplicate set is aria-hidden and one visually-hidden static
 * list carries the content for screen readers (announced once).
 * Pauses only off-screen (lifecycle), resuming at the same position.
 */
export function Certificates() {
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const track = trackRef.current
      if (!track || reducedMotion) return

      const setWidth = track.scrollWidth / 2 // one full copy of the list
      // Endless wrap: each repeat starts at x=0 — with the track holding two
      // identical copies, the seam is invisible (copy 2 slides into copy 1's
      // start position). No modifiers needed.
      const tween = gsap.fromTo(
        track,
        { x: 0 },
        {
          x: -setWidth,
          duration: setWidth / SPEED_PX_PER_S,
          ease: 'none',
          repeat: -1,
        },
      )

      // Lifecycle pause: only when the section is off-screen. Resume keeps
      // the same tween (same position) — no jump.
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) tween.play()
          else tween.pause()
        },
        { rootMargin: '100px' },
      )
      io.observe(rootRef.current!)

      // Tab hidden: pause as well (perf win only).
      const onVis = () => {
        if (document.hidden) tween.pause()
        else if (rootRef.current?.checkVisibility()) tween.play()
      }
      document.addEventListener('visibilitychange', onVis)

      return () => {
        tween.kill()
        io.disconnect()
        document.removeEventListener('visibilitychange', onVis)
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  return (
    <section ref={rootRef} id="certificates" className="py-24">
      <div className="mx-auto mb-12 max-w-6xl px-4">
        <h2 className="max-w-4xl font-display font-bold leading-[1.05] text-[clamp(2.5rem,1.4rem+4.4vw,4.5rem)]">
          Learning &amp;{' '}
          <span className="bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] bg-clip-text text-transparent">
            achievements
          </span>
        </h2>
      </div>

      {/* Screen-reader content (announced once, static order). */}
      <div className="sr-only">
        <h3>Certificates</h3>
        <ul>
          {CERTIFICATES.map((c) => (
            <li key={c.id}>
              {c.title} — {c.issuer}, {c.date}
            </li>
          ))}
        </ul>
      </div>

      {reducedMotion ? (
        /* Static fallback: grid of all certificates, each with its caption. */
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATES.map((c) => (
            <CertCard key={c.id} cert={c} />
          ))}
        </div>
      ) : (
        <div
          className="overflow-hidden"
          aria-hidden="true" /* duplicated looping DOM is decorative */
        >
          <div ref={trackRef} className="flex w-max gap-6 pr-6 will-change-transform">
            {[...CERTIFICATES, ...CERTIFICATES].map((c, i) => (
              <CertCard key={`${c.id}-${i}`} cert={c} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
