import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { PROJECTS, type Category } from '../../../data/projects'
import { ProjectCard } from './ProjectCard'

gsap.registerPlugin(ScrollTrigger, Flip)

const TABS: Array<{ id: Category | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'core-iot', label: 'Core/IoT' },
  { id: 'technical', label: 'Technical' },
  { id: 'analytical', label: 'Analytical' },
]

const FEATURED = PROJECTS.filter((p) => p.featured)
const ALSO_BUILT = PROJECTS.filter((p) => !p.featured)

/**
 * Projects — Option A: deck → spread (Design §5, TRD §11).
 * Desktop + motion: cards start as a stacked deck; the section pins and ~120vh
 * of scroll scrubs a Flip to a grid; tabs activate after the spread completes
 * and filter with a second Flip (the two never overlap). Mobile/reduced
 * motion: simple list/grid with batch reveal, no pin.
 */
export function Projects() {
  const reducedMotion = useReducedMotion()
  const [tab, setTab] = useState<Category | 'all'>('all')
  const [spread, setSpread] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const tablistRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const apply = () => setIsMobile(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  const visible = useMemo(
    () => (tab === 'all' ? FEATURED : FEATURED.filter((p) => p.category === tab)),
    [tab],
  )

  // ---- Sliding pill under the active tab ----
  useGSAP(
    () => {
      const pill = pillRef.current
      const list = tablistRef.current
      if (!pill || !list) return
      const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
      const active = tabs.find((t) => t.dataset.tab === tab)
      if (!active) return
      const lr = list.getBoundingClientRect()
      const r = active.getBoundingClientRect()
      gsap.to(pill, {
        opacity: 1,
        x: r.left - lr.left,
        width: r.width,
        height: r.height,
        duration: 0.35,
        ease: 'power3.out',
      })
    },
    { scope: rootRef, dependencies: [tab] },
  )

  // ---- Keyboard navigation for the ARIA tabs ----
  const onTablistKeyDown = (e: React.KeyboardEvent) => {
    const idx = TABS.findIndex((t) => t.id === tab)
    let next: number
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    else return
    e.preventDefault()
    setTab(TABS[next].id)
    const tabs = tablistRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    tabs?.[next]?.focus()
  }

  // ---- Deck → spread (desktop, motion only) + filter Flip ----
  useGSAP(
    () => {
      const root = rootRef.current
      const grid = gridRef.current
      if (!root || !grid) return

      // Mobile / reduced motion: static grid, batch reveal (once each).
      if (reducedMotion || isMobile) {
        const cards = grid.querySelectorAll('[data-project-card]')
        gsap.set(cards, { clearProps: 'all' })
        if (!reducedMotion) {
          gsap.set(cards, { y: 30, opacity: 0 })
          ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.06,
                ease: 'power3.out',
                overwrite: true,
              }),
          })
        }
        return
      }

      const mm = gsap.matchMedia()
      mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-project-card]', grid)
        if (!cards.length) return

        // Deck state: stack cards; the grid keeps a fixed min-height matching
        // its spread size so the layout around the pin never collapses.
        const deckOn = () => {
          grid.classList.add('is-decking')
          cards.forEach((card, i) => {
            card.classList.add('is-deck')
            card.style.setProperty('--i', String(i))
          })
        }
        const deckOff = () => {
          grid.classList.remove('is-decking')
          cards.forEach((card) => card.classList.remove('is-deck'))
        }
        // Measure the SPREAD height first, then deck with that height locked
        // in — the pin spacer is computed from the decked layout, so it must
        // reserve the grid's final size or the sections below get overlapped.
        const spreadHeight = grid.scrollHeight
        const lockHeight = () => {
          grid.style.height = `${spreadHeight}px`
        }
        const unlockHeight = () => {
          grid.style.height = ''
        }
        deckOn()
        lockHeight()

        let flipToGrid: gsap.core.Timeline | null = null
        let spreadDone = false

        // --- Pin + scrub deck → grid ---
        const st = ScrollTrigger.create({
          trigger: root,
          start: 'top top',
          end: '+=120%',
          pin: true,
          scrub: 0.8,
          // Recompute on refresh: re-deck only while not yet spread
          // (re-decking after the spread would collapse the grid again).
          onRefreshInit: () => {
            if (!spreadDone) deckOn()
          },
          onUpdate: (self) => {
            const p = self.progress
            if (p > 0 && !flipToGrid) {
              // Record the deck state NOW (cards are stacked), then un-deck
              // and let Flip tween each card to its grid spot.
              const deckState = Flip.getState(cards, { props: 'opacity,transform' })
              deckOff()
              flipToGrid = Flip.from(deckState, {
                absolute: true,
                scale: true,
                stagger: { amount: 0.6, from: 'start' },
                ease: 'power3.inOut',
                paused: true,
                immediateRender: false,
              })
            }
            if (flipToGrid) {
              flipToGrid.progress(p)
              const done = p >= 1
              if (done !== spreadDone) {
                spreadDone = done
                if (done) {
                  // Kill the Flip, clear inline props and unlock the height so
                  // the cards return to normal grid flow.
                  flipToGrid.kill()
                  flipToGrid = null
                  unlockHeight()
                  gsap.set(cards, { clearProps: 'all' })
                }
                setSpread(done)
              }
            }
          },
          onLeaveBack: () => {
            // re-stack when scrolling back above the pin start
            if (flipToGrid) {
              flipToGrid.kill()
              flipToGrid = null
            }
            spreadDone = false
            setSpread(false)
            deckOn()
            lockHeight()
          },
        })

        // --- Filtering (second Flip, only after spread completes) ---
        return () => {
          st.kill()
          flipToGrid?.kill()
        }
      })

      return () => mm.revert()
    },
    { scope: rootRef, dependencies: [reducedMotion, isMobile] },
  )

  // ---- Filter Flip (runs when tab changes while spread) ----
  const prevCardsRef = useRef<HTMLElement[]>([])
  useGSAP(
    () => {
      const grid = gridRef.current
      if (!grid || !spread || reducedMotion || isMobile) {
        prevCardsRef.current = []
        return
      }
      const current = gsap.utils.toArray<HTMLElement>('[data-project-card]', grid)
      if (!prevCardsRef.current.length) {
        prevCardsRef.current = current
        return
      }
      const state = Flip.getState(current.concat(prevCardsRef.current), {
        props: 'opacity,transform',
      })
      // Cards staying in: glide; leaving: fade/scale out; entering: fade in.
      Flip.from(state, {
        absolute: true,
        scale: true,
        duration: 0.55,
        ease: 'power3.inOut',
        stagger: 0.04,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3 }),
      })
      prevCardsRef.current = current
    },
    { scope: rootRef, dependencies: [tab, spread] },
  )

  return (
    <section ref={rootRef} id="projects" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-10 max-w-4xl font-display font-bold leading-[1.05] text-[clamp(2.5rem,1.4rem+4.4vw,4.5rem)]">
          Selected{' '}
          <span className="bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] bg-clip-text text-transparent">
            work
          </span>
        </h2>

        {/* ARIA tabs (active only after spread on desktop-motion) */}
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Project categories"
          onKeyDown={onTablistKeyDown}
          className="relative mb-10 flex w-fit max-w-full gap-1 overflow-x-auto rounded-pill border border-line bg-surface p-1"
        >
          <span
            ref={pillRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-pill bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] opacity-0"
          />
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              data-tab={t.id}
              tabIndex={tab === t.id ? 0 : -1}
              disabled={!spread && !reducedMotion && !isMobile}
              onClick={() => setTab(t.id)}
              className={`relative z-10 whitespace-nowrap rounded-pill px-4 py-2 font-body text-sm transition-colors ${tab === t.id ? 'text-bg' : 'text-text-muted hover:text-text'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Card grid / deck */}
        <div
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          ref={gridRef}
          className="relative grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {visible.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>

        {/* Also built — compact row, not part of the deck/tabs */}
        <div className="mt-14">
          <h3 className="font-mono text-xs uppercase tracking-widest text-text-muted">Also built</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ALSO_BUILT.map((p) => (
              <article
                key={p.slug}
                data-also-card
                className="flex items-center gap-4 rounded-card border border-line bg-surface p-4"
              >
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-brand-teal/50 font-display text-sm font-bold text-brand-teal"
                >
                  {p.title
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold text-text">{p.title}</p>
                  <p className="truncate text-xs text-text-muted">{p.oneLiner}</p>
                </div>
                {p.githubUrl ? (
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-pill border border-brand-green/50 px-3 py-1 font-body text-xs text-brand-green transition-colors hover:bg-brand-green hover:text-bg"
                  >
                    GitHub ↗
                  </a>
                ) : (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-disabled="true"
                    title="Coming soon"
                    className="shrink-0 cursor-default rounded-pill border border-line px-3 py-1 font-body text-xs text-text-muted opacity-70"
                  >
                    Know more →
                  </span>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
