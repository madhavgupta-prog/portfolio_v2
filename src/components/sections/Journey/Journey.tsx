import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { JOURNEY_ITEMS } from '../../../data/journey'
import { buildStairPath, buildRailPath, EDGE_INSET, type StairNode } from './buildStairPath'
import { JourneyCard } from './JourneyCard'

gsap.registerPlugin(ScrollTrigger)

const STRIP_HEAD = 'rgba(184,255,228,0.95)'
const STRIP_GLOW = 'rgba(65,223,151,0.45)'

/**
 * Journey — stair timeline with a scroll-travelling glow strip (owner
 * fix-pass): one continuous unbroken path BEHIND opaque cards, horizontal
 * steps inside the card gaps, short stubs connecting to each card's side,
 * no stationary rings/dots. Strip = short gradient segment oriented along
 * the path tangent. Cards reveal as the strip passes their vertical centre.
 */
export function Journey() {
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const rowsRef = useRef<HTMLUListElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const ghostRef = useRef<SVGPathElement>(null)
  const mainRef = useRef<SVGPathElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<SVGPathElement>(null)
  const trailGlowRef = useRef<SVGPathElement>(null)
  const headDotRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const apply = () => setIsMobile(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  useGSAP(
    () => {
      const root = rootRef.current
      const rows = rowsRef.current
      const svg = svgRef.current
      const main = mainRef.current
      const ghost = ghostRef.current
      const strip = stripRef.current
      const trail = trailRef.current
      const trailGlow = trailGlowRef.current
      const headDot = headDotRef.current
      if (!root || !rows || !svg || !main || !ghost || !strip || !trail || !trailGlow || !headDot) return

      let resizeObserver: ResizeObserver | null = null
      let st: ScrollTrigger | null = null
      const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-card]'))
      const cardRows = Array.from(root.querySelectorAll<HTMLElement>('[data-node-row]'))

      const revealCards = (targets: Element[], animate: boolean) => {
        if (animate) {
          gsap.to(targets, {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.55,
            stagger: 0.05,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        } else {
          gsap.set(targets, { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)' })
        }
      }

      // Reduced motion / no-JS: full path static, all cards visible, no strip.
      if (reducedMotion) {
        const rootRect = rows.getBoundingClientRect()
        const rowRects = cardRows.map((el) => {
          const r = el.getBoundingClientRect()
          return {
            x: r.left - rootRect.left + r.width / 2,
            y: r.top - rootRect.top + r.height / 2,
          } satisfies StairNode
        })
        const d = isMobile
          ? buildRailPath(
              rowRects.map((p) => ({ x: EDGE_INSET, y: p.y })),
              rootRect.width,
              rowRects.map((p) => p.x),
            )
          : buildStairPath(rowRects, rootRect.width)
        svg.setAttribute('viewBox', `0 0 ${rootRect.width} ${rootRect.height}`)
        ghost.setAttribute('d', d)
        main.setAttribute('d', d)
        main.style.strokeDasharray = `${main.getTotalLength()}`
        main.style.strokeDashoffset = '0'
        strip.style.display = 'none'
        trail.style.display = 'none'
        trailGlow.style.display = 'none'
        headDot.style.display = 'none'
        return
      }

      let fractions: number[] = []
      let total = 0
      let rootHeight = 0
      let revealedCount = 0
      // Dense lookup table (built once per layout): sampleY[i] is the path
      // point's y at length i/N*total. The stair/rail paths are monotone in y
      // (they only ever go down or flat), so a binary search over this table
      // replaces the per-frame 300-step getPointAtLength walk — that walk was
      // the main cost in the scrub handler and the source of the stepped,
      // jerky feel (frame budget blown on scroll frames).
      const N = 720
      const sampleY = new Float32Array(N + 1)
      // Y-mapping: scroll progress p ∈ [0,1] maps to the path length whose
      // point sits at viewport-line y(p) (fixed ~60% line). The long flat
      // horizontal steps therefore consume length quickly near the same line
      // (fast dash advance), while card-to-card verticals spread out — so
      // cards reveal strictly one per scroll band, in order.
      const LINE = 0.6 // fraction of viewport height
      const LINE_PX = 8 // px tolerance when searching

      const measure = () => {
        const rootRect = rows.getBoundingClientRect()
        const rowRects = cardRows.map((el) => {
          const r = el.getBoundingClientRect()
          return {
            x: r.left - rootRect.left + r.width / 2,
            y: r.top - rootRect.top + r.height / 2,
          } satisfies StairNode
        })
        const width = rootRect.width
        rootHeight = rootRect.height
        const d = isMobile
          ? buildRailPath(
              rowRects.map((p) => ({ x: EDGE_INSET, y: p.y })),
              width,
              rowRects.map((p) => p.x),
            )
          : buildStairPath(rowRects, width)
        svg.setAttribute('viewBox', `0 0 ${width} ${rootRect.height}`)
        ghost.setAttribute('d', d)
        main.setAttribute('d', d)
        total = main.getTotalLength()
        main.style.strokeDasharray = `${total}`
        main.style.strokeDashoffset = `${total}`

        // Build the y-lookup table once per layout (720 samples — cheap,
        // one-time; per-frame work becomes a binary search with zero
        // getPointAtLength calls except the single head-dot lookup).
        for (let i = 0; i <= N; i++) {
          sampleY[i] = main.getPointAtLength((i / N) * total).y
        }

        // Bending trail: dasharray = [window, total] so a ~100px segment
        // slides along the path with the offset; it bends at corners for free.
        const window_ = Math.min(100, total * 0.12)
        trail.style.strokeDasharray = `${window_} ${total}`
        trailGlow.style.strokeDasharray = `${window_} ${total}`

        // Card-crossing scroll thresholds: for each card row, the scroll
        // progress p at which the mapped path point first reaches the row's
        // vertical centre (i.e. its stub). Monotonic by construction.
        fractions = cardRows.map((el) => {
          const r = el.getBoundingClientRect()
          const centerY = r.top - rootRect.top + r.height / 2
          // Find the smallest length whose point is at centerY on the card's
          // own side (stub end).
          let bestLen = 0
          let bestDist = Infinity
          const steps = 600
          for (let i = 0; i <= steps; i++) {
            const len = (i / steps) * total
            const pt = main.getPointAtLength(len)
            const cardX = r.left - rootRect.left + (r.width * 0.5)
            const dist =
              Math.abs(pt.y - centerY) +
              Math.abs(pt.x - cardX) * 0.35
            if (dist < bestDist) {
              bestDist = dist
              bestLen = len
            }
          }
          return bestLen / total
        })
      }

      const placeTrail = (progress: number) => {
        // Trail head length = progress * (total + window) so the window slides
        // in from the start and parks fully past the end at p=1.
        const window_ = Math.min(100, total * 0.12)
        const head = progress * (total + window_)
        trail.style.strokeDashoffset = `${-head + window_}`
        trailGlow.style.strokeDashoffset = `${-head + window_}`
        // Bright head dot at the leading end; drawn path stays lit behind it.
        const tipLen = Math.min(Math.max(head - window_, 0), total)
        main.style.strokeDashoffset = `${total - tipLen}`
        const pt = main.getPointAtLength(tipLen)
        headDot.style.transform = `translate(${pt.x - 5}px, ${pt.y - 5}px)`
      }

      const onScrub = () => {
        // Y-mapping: the trail head length = last length whose point sits at
        // or above the fixed viewport line (60% height) in section space —
        // monotonic, and horizontal steps consume their length quickly so
        // cards reveal one per scroll band, in order.
        const rowsTop = rows.getBoundingClientRect().top
        const lineY = window.innerHeight * LINE - rowsTop // section-space y of the line
        const lineYClamped = Math.min(Math.max(lineY, 0), rootHeight) + LINE_PX
        // Binary search the lookup table: largest sample with y <= line.
        // (sampleY is non-decreasing — the path never goes back up.)
        let lo = 0
        let hi = N
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1
          if (sampleY[mid] <= lineYClamped) lo = mid
          else hi = mid - 1
        }
        const p = lo / N // mapped length fraction (samples span [0, total])
        placeTrail(p)
        let count = 0
        for (const f of fractions) if (f <= p + 0.002) count++
        if (count !== revealedCount) {
          revealedCount = count
          revealCards(cards.slice(0, count), true)
        }
      }

      const build = () => {
        measure()
        revealedCount = 0
        gsap.set(cards, { y: 30, opacity: 0.45, clipPath: 'inset(0 0 100% 0)' })
        st?.kill()
        st = ScrollTrigger.create({
          trigger: rows,
          start: 'top 70%',
          end: 'bottom 60%',
          // Longer scrub window = more interpolation frames between scroll
          // events; combined with the O(log n) onUpdate this reads as one
          // continuous glide instead of visible scroll-tick steps.
          scrub: 1,
          onUpdate: () => onScrub(),
          onRefresh: () => onScrub(),
        })
        // Deterministic end state: strip rests at the path's end beside the
        // last card once the section bottom clears the viewport threshold.
        ScrollTrigger.create({
          trigger: rows,
          start: 'bottom 55%',
          end: 'max',
          onEnter: () => {
            revealedCount = fractions.length
            revealCards(cards, true)
            main.style.strokeDashoffset = '0'
            placeTrail(1)
          },
        })
      }

      build()

      resizeObserver = new ResizeObserver(() => {
        build()
        ScrollTrigger.refresh()
      })
      resizeObserver.observe(rows)
      document.fonts?.ready.then(() => {
        build()
        ScrollTrigger.refresh()
      })

      return () => {
        st?.kill()
        resizeObserver?.disconnect()
        gsap.killTweensOf(cards as gsap.TweenTarget)
      }
    },
    { scope: rootRef, dependencies: [reducedMotion, isMobile] },
  )

  const items = JOURNEY_ITEMS

  return (
    <section ref={rootRef} id="journey" className="mx-auto max-w-5xl px-4 py-24">
      <h2 className="mb-16 max-w-4xl font-display font-bold leading-[1.05] text-[clamp(2.5rem,1.4rem+4.4vw,4.5rem)]">
        Let's begin the{' '}
        <span className="bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] bg-clip-text text-transparent">
          journey
        </span>
      </h2>

      <ul ref={rowsRef} className="relative flex flex-col gap-y-12 md:gap-y-16">
        {/* Trace BEHIND the cards: z-0, cards are z-10 with opaque bg. */}
        <svg
          ref={svgRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <defs>
            <linearGradient id="journey-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3DB9AC" />
              <stop offset="1" stopColor="#41DF97" />
            </linearGradient>
          </defs>
          <path ref={ghostRef} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path ref={mainRef} fill="none" stroke="url(#journey-grad)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {/* Bending trail: wide soft glow stroke under a thin bright stroke,
              both sliding a dash window along the same d (bends at corners). */}
          <path
            ref={trailGlowRef}
            fill="none"
            stroke="rgba(184,255,228,0.22)"
            strokeWidth="9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ filter: 'blur(3px)' }}
          />
          <path
            ref={trailRef}
            fill="none"
            stroke="url(#journey-grad)"
            strokeWidth="3"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {items.map((item, i) => {
          const side = (i % 2 === 0 ? 0 : 1) as 0 | 1
          return (
            <li
              key={item.n}
              data-node-row
              className={
                isMobile
                  ? 'relative z-10 grid grid-cols-[44px_1fr] pl-0'
                  : `relative z-10 grid items-center ${side === 0 ? 'grid-cols-[72px_1fr]' : 'grid-cols-[1fr_72px]'}`
              }
            >
              <div
                className={
                  isMobile
                    ? 'col-start-2 pl-4'
                    : side === 0
                      ? 'col-start-2 pl-10 pr-2'
                      : 'col-start-1 pr-10 pl-2'
                }
              >
                <JourneyCard item={item} />
              </div>
            </li>
          )
        })}

        {/* Travelling trail head dot (motion only) — above the path, under the
            cards. The strip div itself is no longer used for orientation; only
            the bright head dot remains. */}
        <div
          ref={headDotRef}
          aria-hidden
          className={`absolute left-0 top-0 z-0 h-2.5 w-2.5 rounded-full bg-brand-mint ${
            reducedMotion ? 'hidden' : ''
          }`}
          style={{ boxShadow: `0 0 10px 3px ${STRIP_HEAD}, 0 0 24px 8px ${STRIP_GLOW}` }}
        />
        {/* Legacy strip element kept hidden (refs still wired for reduced-motion). */}
        <div
          ref={stripRef}
          aria-hidden
          className={`hidden`}
        />
      </ul>
    </section>
  )
}

/* EDGE_INSET re-export keeps the stair builder's inset tunable from one place. */
export { EDGE_INSET }
