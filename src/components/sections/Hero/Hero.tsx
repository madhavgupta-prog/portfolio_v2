import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useIntro } from '../../../context/IntroContext'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { SOCIAL_LINKS } from '../../../lib/social'
import { Button } from '../../ui/Button'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Hero stagger timings (Design §2). Full version after the intro, 0.6 s short version otherwise. */
const STAGGER_FULL = { wordmark: 0.0, avatar: 0.35, roles: 0.75, ctas: 0.95, social: 1.15, nav: 1.3 }
const STAGGER_SHORT = { wordmark: 0.0, avatar: 0.08, roles: 0.18, ctas: 0.28, social: 0.38, nav: 0.45 }

const ROLE_LEFT = 'INSTRUMENTATION & CONTROL ENGINEERING'
const ROLE_RIGHT = 'IOT · FULL-STACK · AI ENGINEER'

/* Small inline icon set for the social rail (stroke = currentColor). */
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

export function Hero() {
  const { phase } = useIntro()
  const reducedMotion = useReducedMotion()
  const [wordmarkOk, setWordmarkOk] = useState(true)
  const rootRef = useRef<HTMLElement>(null)

  // All hero motion in one context, cleaned up automatically (CLAUDE rule).
  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const q = gsap.utils.selector(root)
      const els = (name: string) => q(`[data-hero-el="${name}"]`)

      // Reduced motion: fully static — no hidden states, no ambient, no scrub.
      if (reducedMotion) {
        gsap.set(root.querySelectorAll('[data-hero-el]'), { clearProps: 'all' })
        return
      }

      // ---- Initial hidden states (transform/opacity/clip-path only) ----
      gsap.set(els('wordmark'), { clipPath: 'inset(0 0 100% 0)', y: 24 })
      gsap.set(els('avatar'), { yPercent: 6, scale: 0.96, opacity: 0 })
      gsap.set(els('avatar-glow'), { opacity: 0 })
      gsap.set(els('role'), { y: 18, opacity: 0 })
      gsap.set(els('ctas'), { y: 20, opacity: 0 })
      gsap.set(els('social'), { x: -12, opacity: 0 })

      const buildStagger = (t: typeof STAGGER_FULL) => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.to(els('wordmark'), {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          duration: 0.9,
          ease: 'power4.out',
        }, t.wordmark)
          .to(els('avatar'), { yPercent: 0, scale: 1, opacity: 1, duration: 0.8 }, t.avatar)
          .fromTo(els('avatar-glow'), { opacity: 0, scale: 0.7 },
            { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, t.avatar)
          .to(els('avatar-glow'), { // green pulse settles behind the avatar
            opacity: 0.6,
            duration: 0.5,
            ease: 'sine.inOut',
          }, t.avatar + 0.5)
          .to(els('role'), { y: 0, opacity: 1, duration: 0.6, stagger: 0.1 }, t.roles)
          .to(els('ctas'), { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' }, t.ctas)
          .to(els('social'), { x: 0, opacity: 1, duration: 0.5, stagger: 0.06 }, t.social)
        return tl
      }

      // ---- Intro-triggered stagger ----
      // Runs whenever the phase leaves 'trace' (and on strict-mode remounts,
      // since the context revert clears the hidden states). Full version only
      // if the WebGL open is actually running (body is scroll-locked until it
      // finishes); otherwise the short 0.6 s cut.
      if (phase !== 'trace') {
        const full = document.body.classList.contains('intro-lock')
        void buildStagger(full ? STAGGER_FULL : STAGGER_SHORT)
      }

      // ---- Ambient: drifting glow blobs + breathing avatar glow ----
      const ambient = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
      ambient.to(q('[data-blob="1"]'), { xPercent: 8, yPercent: -6, duration: 17 }, 0)
        .to(q('[data-blob="2"]'), { xPercent: -7, yPercent: 7, duration: 20 }, 0)
        .to(q('[data-blob="3"]'), { xPercent: 5, yPercent: 5, duration: 14 }, 0)
      const breathe = gsap.to(els('avatar-glow'), {
        opacity: 0.9,
        scale: 1.05,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      // Pause ambient loops while the hero is off-screen.
      const st = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          if (self.isActive) {
            ambient.play()
            breathe.play()
          } else {
            ambient.pause()
            breathe.pause()
          }
        },
      })

      // ---- Scroll depth: layered scrubbed y over the first viewport ----
      const depth = gsap.timeline({
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.6 },
      })
      depth.to(els('wordmark'), { y: -70, ease: 'none' }, 0)
        .to(els('avatar'), { yPercent: -4, ease: 'none' }, 0)
        .to(els('role'), { y: -30, ease: 'none' }, 0)

      return () => {
        st.kill()
        ambient.kill()
        breathe.kill()
      }
    },
    { scope: rootRef, dependencies: [phase, reducedMotion] },
  )

  return (
    <section
      ref={rootRef}
      id="home"
      aria-label="Introduction — Madhav Gupta"
      className="relative flex min-h-screen flex-col overflow-hidden"
    >
      {/* Layer 0: dark gradient + soft glow blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#0a201d_0%,#040b0a_60%)]" />
        <div
          data-blob="1"
          className="absolute left-[8%] top-[18%] h-104 w-104 rounded-full bg-brand-teal/12 blur-3xl will-change-transform"
        />
        <div
          data-blob="2"
          className="absolute right-[6%] top-[30%] h-120 w-120 rounded-full bg-brand-green/10 blur-3xl will-change-transform"
        />
        <div
          data-blob="3"
          className="absolute left-[38%] top-[55%] h-88 w-88 rounded-full bg-tube-teal/14 blur-3xl will-change-transform"
        />
      </div>

      {/* Social icon rail (desktop, left edge, vertically centred).
          role="list"-less plain group: a second <nav> here would create a
          duplicate navigation landmark (axe landmark-unique). */}
      <div
        role="group"
        aria-label="Social links"
        className="absolute left-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-5 md:flex"
      >
        <span aria-hidden className="mb-1 h-10 w-px bg-line" />
        {SOCIAL_LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith('http') ? '_blank' : undefined}
            rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
            aria-label={l.label}
            data-hero-el="social"
            className="group relative flex h-9 w-9 items-center justify-center rounded-pill text-text-muted transition-all duration-300 hover:-translate-y-1 hover:text-brand-mint focus-visible:text-brand-mint"
          >
            <SocialIcon name={l.label} />
            {/* hover label */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-full ml-2 rounded-pill border border-line bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-text opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {l.label}
            </span>
          </a>
        ))}
        <span aria-hidden className="mt-1 h-10 w-px bg-line" />
      </div>

      {/* ---- Stage: wordmark behind, avatar overlapping, roles flanking ---- */}
      <div
        className="
          relative z-10 flex flex-1 flex-col items-center
          px-4 pt-14 pb-40 md:overflow-visible md:pb-0
        "
      >
        {/**
          Desktop stage = explicit-height positioning context so the absolute
          layers (wordmark / avatar / roles / CTAs) land deterministically;
          mobile falls back to normal flow.
        */}
        <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center md:block md:h-[calc(100vh-4rem)]">
          {/* Wordmark */}
          <h1 className="relative z-0 flex flex-col items-center md:absolute md:inset-x-0 md:top-[12%]">
            <span className="sr-only">Madhav Gupta</span>
            <span data-hero-el="wordmark" className="relative block will-change-transform">
              {wordmarkOk ? (
                <img
                  src="/madhav-wordmark.png"
                  alt=""
                  width={960}
                  height={168}
                  onError={() => setWordmarkOk(false)}
                  className="relative z-0 w-[min(78vw,56rem)] drop-shadow-[0_0_24px_rgba(65,223,151,0.25)]"
                />
              ) : (
                <span className="relative z-0 block font-display text-5xl font-bold md:text-7xl">
                  Madhav Gupta
                </span>
              )}
            </span>
          </h1>

          {/* Avatar: bottom-anchored on desktop, bleeds off the bottom edge;
              head overlaps the wordmark's middle. Soft fade at the cut line. */}
          <div
            data-hero-el="avatar"
            className="
              pointer-events-none relative z-10 mt-[-6%] flex justify-center
              md:absolute md:inset-x-0 md:bottom-[-4%] md:mt-0 md:justify-center
              will-change-transform
            "
          >
            <span
              aria-hidden
              data-hero-el="avatar-glow"
              className="absolute bottom-[16%] left-1/2 h-[62%] w-[80%] -translate-x-1/2 rounded-full bg-brand-green/20 blur-3xl"
            />
            <img
              src="/avatar.webp"
              alt=""
              width={912}
              height={1128}
              className="
                relative z-10 h-[min(62vh,30rem)] w-auto object-contain object-bottom
                md:h-[min(92vh,54rem)]
                [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)]
                [-webkit-mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)]
              "
            />
          </div>

          {/* Role lines flank the avatar at mid-body height, aligned to the
              wordmark's left/right edges (same container width). */}
          <div className="relative z-20 mt-6 flex w-full flex-col items-center gap-2 md:absolute md:inset-x-0 md:top-[46%] md:mt-0 md:block">
            <p
              data-hero-el="role"
              className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted md:absolute md:left-0 md:top-[54%] md:origin-top-left md:text-sm md:leading-none"
            >
              {ROLE_LEFT}
            </p>
            <p
              data-hero-el="role"
              className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted md:absolute md:right-0 md:top-[54%] md:origin-top-right md:text-sm md:leading-none md:text-right"
            >
              {ROLE_RIGHT}
            </p>
          </div>

          {/* CTAs: in front of the avatar's lower body (z-30 > avatar z-10) */}
          <div
            data-hero-el="ctas"
            className="
              relative z-30 mt-8 flex flex-col items-center gap-4
              md:absolute md:inset-x-0 md:bottom-[5%] md:mt-0 md:flex-row md:justify-center
            "
          >
            <Button href="/resume.pdf" external>
              Resume
            </Button>
            <Button href="#projects" variant="outline">
              Projects
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
