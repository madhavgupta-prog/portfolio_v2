import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { useIntro } from '../../context/IntroContext'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const NAV_ITEMS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#journey', label: 'Journey' },
  { href: '#projects', label: 'Projects' },
  { href: '#certificates', label: 'Certificates' },
  { href: '#contact', label: 'Contact' },
] as const

/** Sticky navbar shell with scrollspy highlighting (active pill in later phase). */
export function Navbar() {
  const [active, setActive] = useState<string>('home')
  const [open, setOpen] = useState(false)
  const { phase } = useIntro()
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  // Nav items join the hero's intro stagger (Design §2), from outside the hero.
  useGSAP(
    () => {
      const items = gsap.utils.selector(rootRef)('[data-hero-el="nav-item"]')
      if (!items.length || reducedMotion) return

      if (phase === 'trace') {
        gsap.set(items, { y: -10, opacity: 0 })
      } else {
        const short = !document.body.classList.contains('intro-lock')
        gsap.to(items, {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.04,
          delay: short ? 0.45 : 1.3,
          ease: 'power3.out',
        })
      }
    },
    { scope: rootRef, dependencies: [phase, reducedMotion] },
  )

  useEffect(() => {
    const sections = NAV_ITEMS.map((i) => document.getElementById(i.href.slice(1)))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    sections.forEach((s) => s && observer.observe(s))
    return () => observer.disconnect()
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2" aria-label="MG — home">
          <img src="/logo.svg" alt="MG logo" width={28} height={26} />
          <span className="font-display text-lg font-semibold">MG</span>
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={active === item.href.slice(1) ? 'true' : undefined}
                  data-hero-el="nav-item"
                  className={`rounded-pill px-3 py-1.5 font-body text-sm transition-colors ${active === item.href.slice(1)
                      ? 'bg-surface text-brand-green'
                      : 'text-text-muted hover:text-text'
                    }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="rounded-pill border border-line px-4 py-1.5 font-body text-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-drawer"
          onClick={() => setOpen((v) => !v)}
        >
          Menu
        </button>
      </div>

      {open && (
        <nav id="mobile-drawer" aria-label="Mobile" className="border-t border-line bg-surface px-4 py-3 md:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-pill px-3 py-2 text-sm text-text-muted hover:text-text"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
