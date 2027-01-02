import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { SOCIAL_LINKS } from '../../../lib/social'
import { ContactForm } from './ContactForm'

gsap.registerPlugin(ScrollTrigger)

/** Social icon set — same inline SVGs as the hero rail. */
function SocialIcon({ name }: { name: string }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (name) {
    case 'GitHub':
      return (
        <svg {...common}>
          <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      )
    case 'LinkedIn':
      return (
        <svg {...common}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      )
    case 'LeetCode':
      return (
        <svg {...common}>
          <path d="m13 3 -7 9 7 9" />
          <path d="m17 9 2 3-2 3" />
        </svg>
      )
    case 'Instagram':
      return (
        <svg {...common}>
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
        </svg>
      )
    default: // Email
      return (
        <svg {...common}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      )
  }
}

/**
 * Contact — two-column layout (details/socials | form), heading in the site's
 * big-gradient style. Scroll-reveal via batch; reduced motion = static.
 */
export function Contact() {
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  // ---- Scroll-driven dark → white theme shift (Part 3) ----
  // Tweening CSS custom properties on the section (registered with GSAP's
  // CSSPlugin) so every descendant reading them re-resolves each frame — a
  // single scrubbed tween flips the whole palette smoothly.
  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      if (reducedMotion) {
        // Reduced motion: stay dark (consistent with the rest of the site) —
        // no flash/flicker, never switches.
        return
      }
      gsap.set(root, { '--ct-bg': '#040b0a' })
      gsap.to(root, {
        '--ct-bg': '#f6faf8',
        '--ct-surface': '#ffffff',
        '--ct-text': '#0b1f1a',
        '--ct-text-muted': '#47645c',
        '--ct-line': 'rgba(6, 32, 26, 0.14)',
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top 80%',
          end: 'top 30%',
          scrub: 0.6,
        },
      })
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  useGSAP(
    () => {
      if (reducedMotion) return
      const els = gsap.utils.toArray<HTMLElement>('[data-contact-el]', rootRef.current)
      gsap.set(els, { y: 24, opacity: 0.45, clipPath: 'inset(0 0 100% 0)' })
      ScrollTrigger.batch(els, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.6,
            stagger: 0.07,
            ease: 'power3.out',
            overwrite: true,
          }),
      })
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  return (
    <section
      ref={rootRef}
      id="contact"
      data-theme-shift
      className="rounded-none py-24"
      style={{
        backgroundColor: 'var(--ct-bg, var(--color-bg))',
        color: 'var(--ct-text, var(--color-text))',
      }}
    >
      <div className="mx-auto max-w-6xl px-4">
        <h2 data-contact-el className="mb-14 max-w-4xl font-display font-bold leading-[1.05] text-[clamp(2.5rem,1.4rem+4.4vw,4.5rem)]">
          Get in{' '}
          <span className="bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] bg-clip-text text-transparent">
            touch
          </span>
        </h2>

        <div className="grid gap-12 md:grid-cols-[1fr_1.2fr]">
          {/* Left: details + socials (no phone anywhere) */}
          <div className="flex flex-col gap-8">
            <div data-contact-el>
              <h3 className="font-display text-xl font-semibold" style={{ color: 'var(--ct-text, var(--color-text))' }}>
                Let's build something together
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--ct-text-muted, var(--color-text-muted))' }}>
                Open to internships, open-source collaborations and interesting
                problems across IoT, full-stack and AI. The fastest way to reach
                me is email or any of the links below.
              </p>
            </div>

            <nav data-contact-el aria-label="Social links" className="flex flex-col gap-3">
              {SOCIAL_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target={l.href.startsWith('http') ? '_blank' : undefined}
                  rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="group flex w-fit items-center gap-3 font-body text-sm transition-colors duration-300 hover:text-brand-green"
                  style={{ color: 'var(--ct-text-muted, var(--color-text-muted))' }}
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-pill border transition-colors duration-300 group-hover:border-brand-green/60 group-hover:text-brand-green"
                    style={{ borderColor: 'var(--ct-line, var(--color-line))' }}
                  >
                    <SocialIcon name={l.label} />
                  </span>
                  <span className="group-hover:underline">{l.label}</span>
                </a>
              ))}
            </nav>
          </div>

          {/* Right: the form */}
          <div
            data-contact-el
            className="rounded-card border p-6 md:p-8"
            style={{
              backgroundColor: 'var(--ct-surface, var(--color-surface))',
              borderColor: 'var(--ct-line, var(--color-line))',
            }}
          >
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
