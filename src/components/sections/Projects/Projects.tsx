import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { PROJECTS, type Category } from '../../../data/projects'
import { ProjectCard } from './ProjectCard'

const TABS: Array<{ id: Category | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'core-iot', label: 'Core/IoT' },
  { id: 'tech', label: 'Tech' },
  { id: 'analytical', label: 'Analytical' },
]

const FEATURED = PROJECTS.filter((p) => p.featured)
const ALSO_BUILT = PROJECTS.filter((p) => !p.featured)

/** Autoplay: each card holds ~3 s, then advances one step. */
const HOLD_MS = 3000
/** Slide transition duration (ms) — matches the CSS transform transition. */
const SLIDE_MS = 700

/**
 * Projects — continuous auto-advancing infinite carousel (owner redesign,
 * replaces the deck→spread Flip + pin). Cards slide one at a time; each card
 * pauses in view ~3 s. Arrows (and touch swipe) navigate manually and reset
 * the autoplay timer, resuming after. The loop is seamless via cloned slides
 * (shown only during wrap transitions, then snapped back). No pin, no
 * ScrollTrigger — the Projects/Certificates overlap bug is structurally gone.
 * Reduced motion: no autoplay, arrows slide instantly (no transition).
 */
export function Projects() {
  const reducedMotion = useReducedMotion()
  const [tab, setTab] = useState<Category | 'all'>('all')
  const rootRef = useRef<HTMLElement>(null)
  const tablistRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  /** Index into the *logical* list (not the cloned track). */
  const [index, setIndex] = useState(0)
  /** Set while a wrap-around transition is animating via clones. */
  const [wrapping, setWrapping] = useState<null | 'next' | 'prev'>(null)
  /** Autoplay holds while the user just interacted (resumes after a beat). */
  const [holdPaused, setHoldPaused] = useState(false)
  /** Autoplay only runs while the carousel is actually on screen. */
  const [inView, setInView] = useState(false)
  const holdTimerRef = useRef<number | null>(null)

  const visible = useMemo(
    () => (tab === 'all' ? FEATURED : FEATURED.filter((p) => p.category === tab)),
    [tab],
  )
  const count = visible.length

  // Track whether the carousel is on screen (autoplay pauses off-screen,
  // like the Certificates conveyor).
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 },
    )
    io.observe(vp)
    return () => io.disconnect()
  }, [])

  /** Restart the autoplay hold timer (called after any manual action). */
  const restartHold = useCallback(() => {
    setHoldPaused(true)
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current)
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null
      setHoldPaused(false) // state change re-runs the autoplay effect → resumes
    }, HOLD_MS + SLIDE_MS)
  }, [])

  useEffect(
    () => () => {
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current)
    },
    [],
  )

  // Reset to the first card of the new set when the tab changes
  // (derived-adjustment pattern: adjust during render, no effect needed).
  const [prevTab, setPrevTab] = useState(tab)
  if (prevTab !== tab) {
    setPrevTab(tab)
    setIndex(0)
    setWrapping(null)
  }

  /** Move one step in direction dir, without wrap (caller handles wraps). */
  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => {
        const next = i + dir
        if (next < 0) {
          // prev from first → animate to a clone of the last card, then snap.
          setWrapping('prev')
          return count - 1
        }
        if (next >= count) {
          // next from last → animate to a clone of the first card, then snap.
          setWrapping('next')
          return 0
        }
        return next
      })
    },
    [count],
  )

  /** Manual navigation: slide + reset the autoplay timer. */
  const manual = useCallback(
    (dir: 1 | -1) => {
      restartHold()
      go(dir)
    },
    [go, restartHold],
  )

  // ---- Autoplay timer (skipped entirely for reduced motion; paused while
  // the user just interacted and while the carousel is off-screen) ----
  useEffect(() => {
    if (reducedMotion || count === 0 || holdPaused || !inView) return
    const id = window.setTimeout(() => {
      go(1)
    }, HOLD_MS)
    return () => window.clearTimeout(id)
  }, [index, tab, count, reducedMotion, go, wrapping, holdPaused, inView])

  // ---- Keyboard: left/right arrows navigate when the carousel has focus ----
  const onCarouselKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      manual(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      manual(-1)
    }
  }

  // ---- Touch swipe (pointer events cover touch + pen) ----
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    let startX: number | null = null
    let startY: number | null = null
    let tracking = false

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      startX = e.clientX
      startY = e.clientY
      tracking = true
    }
    const onMove = (e: PointerEvent) => {
      if (!tracking || startX === null || startY === null) return
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      // Once horizontal intent is clear, stop the page from scroll-fighting.
      if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        vp.setPointerCapture?.(e.pointerId)
      }
    }
    const onUp = (e: PointerEvent) => {
      if (!tracking) return
      const sx = startX
      const sy = startY
      tracking = false
      startX = null
      startY = null
      if (sx === null || sy === null) return
      const dx = e.clientX - sx
      const dy = e.clientY - sy
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        manual(dx < 0 ? 1 : -1)
      }
    }
    vp.addEventListener('pointerdown', onDown)
    vp.addEventListener('pointermove', onMove)
    vp.addEventListener('pointerup', onUp)
    vp.addEventListener('pointercancel', onUp)
    return () => {
      vp.removeEventListener('pointerdown', onDown)
      vp.removeEventListener('pointermove', onMove)
      vp.removeEventListener('pointerup', onUp)
      vp.removeEventListener('pointercancel', onUp)
    }
  }, [manual])

  // ---- Snap back after a wrap transition finishes ----
  const onTrackTransitionEnd = (e: React.TransitionEvent) => {
    if (e.target !== trackRef.current || e.propertyName !== 'transform') return
    setWrapping(null)
  }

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

  // ---- ARIA tab keyboard nav ----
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

  /**
   * Track content: [prevClone] + slides + [nextClone].
   * Track transform = translateX(-(index+1) * 100%).
   * When wrapping: instead of snapping, translate to the clone one past the
   * end (dir=next) or one before the start (dir=prev), then after the
   * transition, disable the transition and snap back to the real position.
   */
  const prevClone = count > 1 ? visible[count - 1] : null
  const nextClone = count > 1 ? visible[0] : null

  const trackOffset = (index + 1) * -100 // base position (with the clone slot)
  let transform = `translateX(${trackOffset}%)`
  if (wrapping === 'next') transform = `translateX(${(count + 1) * -100}%)`
  if (wrapping === 'prev') transform = 'translateX(0%)'

  return (
    <section ref={rootRef} id="projects" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-10 max-w-4xl font-display font-bold leading-[1.05] text-[clamp(2.5rem,1.4rem+4.4vw,4.5rem)]">
          Selected{' '}
          <span className="bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] bg-clip-text text-transparent">
            work
          </span>
        </h2>

        {/* ARIA tabs */}
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Project categories"
          onKeyDown={onTablistKeyDown}
          className="relative mb-10 flex w-fit max-w-full gap-1 overflow-x-auto rounded-pill border-line bg-surface p-1"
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
              onClick={() => {
                restartHold()
                setTab(t.id)
              }}
              className={`relative z-10 whitespace-nowrap rounded-pill px-4 py-2 font-body text-sm transition-colors ${tab === t.id ? 'text-bg' : 'text-text-muted hover:text-text'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Carousel */}
        <div
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="relative"
        >
          <div className="relative mx-auto w-full max-w-xl">
            <div
              ref={viewportRef}
              role="group"
              aria-roledescription="carousel"
              aria-label="Featured projects"
              tabIndex={0}
              onKeyDown={onCarouselKeyDown}
              style={{ touchAction: 'pan-y' }}
              className="overflow-hidden rounded-card"
            >
            <div
              ref={trackRef}
              onTransitionEnd={onTrackTransitionEnd}
              className="flex"
              style={{
                transform,
                transition: reducedMotion ? 'none' : `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              }}
            >
              {prevClone && (
                <div className="w-full shrink-0 px-2 md:px-3" aria-hidden="true" inert>
                  <ProjectCard project={prevClone} />
                </div>
              )}
              {visible.map((p, i) => (
                <div
                  key={p.slug}
                  className="w-full shrink-0 px-2 md:px-3"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  aria-hidden={i !== index}
                  inert={i !== index || undefined}
                >
                  <ProjectCard project={p} />
                </div>
              ))}
              {nextClone && (
                <div className="w-full shrink-0 px-2 md:px-3" aria-hidden="true" inert>
                  <ProjectCard project={nextClone} />
                </div>
              )}
            </div>
            </div>
          </div>

          {/* Prev / next controls */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => manual(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-pill border-line bg-surface text-text-muted transition-colors duration-300 hover:border-brand-green/50 hover:text-brand-green"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            {/* Slide position dots */}
            <div className="flex items-center gap-2" role="presentation">
              {visible.map((_, i) => (
                <span
                  key={i}
                  aria-hidden
                  className={`h-1.5 rounded-pill transition-all duration-300 ${i === index ? 'w-6 bg-brand-green' : 'w-1.5 bg-line'
                    }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => manual(1)}
              className="flex h-11 w-11 items-center justify-center rounded-pill border-line bg-surface text-text-muted transition-colors duration-300 hover:border-brand-green/50 hover:text-brand-green"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          {/* Screen-reader status: which slide is active */}
          <p className="sr-only" role="status" aria-live="polite">
            Slide {index + 1} of {count}: {visible[index]?.title}
          </p>
        </div>

        {/* Also built — compact row below the carousel */}
        <div className="mt-14">
          <h3 className="font-mono text-xs uppercase tracking-widest text-text-muted">Also built</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {ALSO_BUILT.map((p) => (
              <article
                key={p.slug}
                data-also-card
                className="flex items-center gap-4 rounded-card border-line bg-surface p-4"
              >
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border-brand-teal/50 font-display text-sm font-bold text-brand-teal"
                >
                  {p.title
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold text-text">{p.title}</p>
                  <p className="line-clamp-2 text-xs text-text-muted">{p.oneLiner}</p>
                </div>
                {p.githubUrl ? (
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-pill border-brand-green/50 px-3 py-1 font-body text-xs text-brand-green transition-colors hover:bg-brand-green hover:text-bg"
                  >
                    GitHub ↗
                  </a>
                ) : (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-disabled="true"
                    title="Coming soon"
                    className="shrink-0 cursor-default rounded-pill border-line px-3 py-1 font-body text-xs text-text-muted opacity-70"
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
