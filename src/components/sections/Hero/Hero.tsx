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

export function Hero() {
  const { phase } = useIntro()
  const reducedMotion = useReducedMotion()
  const [wordmarkOk, setWordmarkOk] = useState(true)
  const rootRef = useRef<HTMLElement>(null)

  // All hero motion in one context, cleaned up automatically (CLAUDE rule).
  useGSAP(
    () => {
      const root = rootRef.current
      if (!root || reducedMotion) {
        if (root) gsap.set(root.querySelectorAll('[data-hero-el]'), { clearProps: 'all' })
        return
      }

      const q = gsap.utils.selector(root)
      const els = (name: string) => q(`[data-hero-el="${name}"]`)

      // ---- Initial hidden states (transform/opacity/clip-path only) ----
      gsap.set(els('wordmark'), { clipPath: 'inset(0 0 100% 0)', y: 24 })
      gsap.set(els('avatar'), { yPercent: 6, scale: 0.96, opacity: 0 })
      gsap.set(els('avatar-glow'), { opacity: 0 })
      gsap.set(els('role'), { y: 18, opacity: 0 })
      gsap.set(els('ctas'), { y: 20, opacity: 0 })
      gsap.set(els('social'), { x: -12, opacity: 0 })
      gsap.set(els('nav-item'), { y: -10, opacity: 0 })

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
          .to(els('nav-item'), { y: 0, opacity: 1, duration: 0.4, stagger: 0.04 }, t.nav)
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
          className="absolute left-[8%] top-[18%] h-[26rem] w-[26rem] rounded-full bg-brand-teal/12 blur-3xl will-change-transform"
        />
        <div
          data-blob="2"
          className="absolute right-[6%] top-[30%] h-[30rem] w-[30rem] rounded-full bg-brand-green/10 blur-3xl will-change-transform"
        />
        <div
          data-blob="3"
          className="absolute left-[38%] top-[55%] h-[22rem] w-[22rem] rounded-full bg-tube-teal/14 blur-3xl will-change-transform"
        />
      </div>

      {/* Social rail (desktop, left edge) */}
      <nav
        aria-label="Social links"
        className="absolute left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 md:flex"
      >
        {SOCIAL_LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith('http') ? '_blank' : undefined}
            rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
            data-hero-el="social"
            className="font-mono text-[10px] uppercase tracking-widest text-text-muted transition-all duration-300 [writing-mode:vertical-rl] hover:-translate-y-1 hover:text-brand-mint"
          >
            {l.label}
          </a>
        ))}
        <span aria-hidden className="h-12 w-px bg-line" />
      </nav>

      {/* Layer stack: wordmark behind, avatar in front overlapping its middle */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pt-16">
        <h1 className="relative flex flex-col items-center">
          {/* Visually-hidden accessible name */}
          <span className="sr-only">Madhav Gupta</span>

          {/* Wordmark (decorative) */}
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

          {/* Avatar cut-out overlapping the wordmark's middle, bleeding off the bottom */}
          <span
            data-hero-el="avatar"
            className="pointer-events-none relative z-10 -mt-[8%] flex justify-center will-change-transform"
          >
            <span
              aria-hidden
              data-hero-el="avatar-glow"
              className="absolute bottom-[10%] left-1/2 h-[70%] w-[85%] -translate-x-1/2 rounded-full bg-brand-green/20 blur-3xl"
            />
            <img
              src="/avatar.webp"
              alt=""
              width={912}
              height={1128}
              className="relative z-10 h-[min(58vh,34rem)] w-auto object-contain object-bottom"
            />
          </span>
        </h1>

        {/* Role lines */}
        <div className="relative z-20 mt-6 flex w-full max-w-5xl flex-col items-center justify-between gap-2 md:mt-2 md:flex-row">
          <p
            data-hero-el="role"
            className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted md:text-sm"
          >
            {ROLE_LEFT}
          </p>
          <p
            data-hero-el="role"
            className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted md:text-sm"
          >
            {ROLE_RIGHT}
          </p>
        </div>

        {/* CTAs */}
        <div
          data-hero-el="ctas"
          className="relative z-20 mt-8 flex flex-col items-center gap-4 sm:flex-row"
        >
          <Button href="#contact">Work Together</Button>
          <Button href="#projects" variant="outline">
            Projects
          </Button>
        </div>
      </div>
    </section>
  )
}
