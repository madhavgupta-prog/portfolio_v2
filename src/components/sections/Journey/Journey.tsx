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
      if (!root || !rows || !svg || !main || !ghost || !strip) return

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
        return
      }

      let fractions: number[] = []
      let total = 0
      let revealedCount = 0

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

        // Card-crossing fractions: vertical centre of each card row.
        fractions = cardRows.map((el) => {
          const r = el.getBoundingClientRect()
          const centerY = r.top - rootRect.top + r.height / 2
          let bestLen = 0
          let bestDist = Infinity
          const steps = 500
          for (let i = 0; i <= steps; i++) {
            const len = (i / steps) * total
            const pt = main.getPointAtLength(len)
            const dist = Math.abs(pt.y - centerY) + Math.abs(pt.x - (r.left - rootRect.left + r.width / 2)) * 0.4
            if (dist < bestDist) {
              bestDist = dist
              bestLen = len
            }
          }
          return bestLen / total
        })
      }

      const placeStrip = (progress: number) => {
        const len = progress * total
        const pt = main.getPointAtLength(len)
        // Tangent from a nearby sample (strip tail trails the head).
        const back = main.getPointAtLength(Math.max(0, len - 24))
        const ang = (Math.atan2(pt.y - back.y, pt.x - back.x) * 180) / Math.PI
        strip.style.transform = `translate(${pt.x - 45}px, ${pt.y - 2}px) rotate(${ang}deg)`
      }

      const onScrub = (self: ScrollTrigger) => {
        const progress = self.progress
        placeStrip(progress)
        let count = 0
        for (const f of fractions) if (f <= progress + 0.002) count++
        if (count !== revealedCount) {
          revealedCount = count
          revealCards(cards.slice(0, count), true)
        }
      }

      const build = () => {
        measure()
        revealedCount = 0
        gsap.set(cards, { y: 30, opacity: 0, clipPath: 'inset(0 0 100% 0)' })
        st?.kill()
        st = ScrollTrigger.create({
          trigger: rows,
          start: 'top 70%',
          end: 'bottom 60%',
          scrub: 0.6,
          onUpdate: onScrub,
          onRefresh: (self) => onScrub(self),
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
            placeStrip(1)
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

        {/* Travelling glow strip (motion only) — above the path, UNDER the
            cards so it never draws across card text. */}
        <div
          ref={stripRef}
          aria-hidden
          className={`absolute left-0 top-0 z-0 h-[4px] w-[92px] rounded-full ${
            reducedMotion ? 'hidden' : ''
          }`}
          style={{
            background: `linear-gradient(90deg, rgba(184,255,228,0) 0%, rgba(184,255,228,0.35) 55%, ${STRIP_HEAD} 100%)`,
            boxShadow: `0 0 10px 2px ${STRIP_GLOW}, 0 0 26px 6px rgba(65,223,151,0.2)`,
          }}
        />
      </ul>
    </section>
  )
}

/* EDGE_INSET re-export keeps the stair builder's inset tunable from one place. */
export { EDGE_INSET }
