import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { JOURNEY_ITEMS } from '../../../data/journey'
import { SectionHeading } from '../../ui/SectionHeading'
import { buildStairPath, type StairNode } from './buildStairPath'
import { JourneyNode } from './JourneyNode'

gsap.registerPlugin(ScrollTrigger)

const HEAD_GLOW = 'rgba(184,255,228,0.5)'

/**
 * Journey — stair timeline with a scroll-drawn trace (Design §4, TRD §5).
 * One SVG path zig-zags between alternating left/right edges; the main stroke
 * draws on scroll, a glowing mint head follows the tip, nodes light + cards
 * reveal as the tip passes them. Rebuilds from measured positions on resize
 * and after fonts.ready.
 */
export function Journey() {
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const rowsRef = useRef<HTMLUListElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const ghostRef = useRef<SVGPathElement>(null)
  const mainRef = useRef<SVGPathElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  // Track the breakpoint for the DOM layout; the path rebuild reacts to it
  // via the ResizeObserver below.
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
      const head = headRef.current
      if (!root || !rows || !svg || !main || !ghost || !head) return

      let resizeObserver: ResizeObserver | null = null
      let rebuild = () => { }
      let st: ScrollTrigger | null = null

      const nodeEls = Array.from(rows.querySelectorAll<HTMLElement>('[data-node]'))
      const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-card]'))

      const setLit = (els: Element[], lit: boolean) => {
        for (const el of els) el.classList.toggle('is-lit', lit)
      }

      // Reduced motion / SSR: full path static, everything lit, no head dot.
      if (reducedMotion) {
        // measure + draw full path once (static)
        rebuild = () => {
          const rowRects = nodeEls.map((el) => {
            const r = el.getBoundingClientRect()
            const rootRect = rows.getBoundingClientRect()
            return { x: r.left - rootRect.left + r.width / 2, y: r.top - rootRect.top + r.height / 2 }
          })
          const width = rows.getBoundingClientRect().width
          const d = buildStairPath(rowRects, width)
          const total = main.getTotalLength()
          main.style.strokeDasharray = `${total}`
          main.style.strokeDashoffset = '0'
          ghost.setAttribute('d', d)
          main.setAttribute('d', d)
          head.style.display = 'none'
          setLit(nodeEls, true)
          setLit(cards, true)
        }
        rebuild()
        return () => {
          st?.kill()
          resizeObserver?.disconnect()
        }
      }

      // ---- Motion path ----
      let fractions: number[] = []
      let total = 0

      const measure = () => {
        const rootRect = rows.getBoundingClientRect()
        const rowRects = nodeEls.map((el) => {
          const r = el.getBoundingClientRect()
          return {
            x: r.left - rootRect.left + r.width / 2,
            y: r.top - rootRect.top + r.height / 2,
          } satisfies StairNode
        })
        const width = rootRect.width
        const height = rootRect.height
        const d = buildStairPath(rowRects, width)
        // SVG space = pixel space: viewBox matches the measured box so the
        // path, getPointAtLength and the head dot all share one coordinate
        // system (no mapping bugs).
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
        ghost.setAttribute('d', d)
        main.setAttribute('d', d)
        total = main.getTotalLength()
        main.style.strokeDasharray = `${total}`
        main.style.strokeDashoffset = `${total}`

        // Precompute each node's length fraction (once per layout).
        fractions = rowRects.map((p) => {
          let bestLen = 0
          let bestDist = Infinity
          const steps = 400
          for (let i = 0; i <= steps; i++) {
            const len = (i / steps) * total
            const pt = main.getPointAtLength(len)
            const dist = (pt.x - p.x) ** 2 + (pt.y - p.y) ** 2
            if (dist < bestDist) {
              bestDist = dist
              bestLen = len
            }
          }
          return bestLen / total
        })
      }

      let litCount = 0
      const onScrub = (self: ScrollTrigger) => {
        const progress = self.progress
        const len = progress * total
        const pt = main.getPointAtLength(len)
        // SVG space == pixel space (viewBox matches the measured box).
        head.style.transform = `translate(${pt.x - 7}px, ${pt.y - 7}px)`
        // Node crossing check: cheap array compare, no DOM queries.
        let count = 0
        for (const f of fractions) if (f <= progress + 0.002) count++
        if (count !== litCount) {
          litCount = count
          nodeEls.forEach((el, i) => {
            if (i < count && !el.classList.contains('is-lit')) {
              setLit([el], true)
              const ring = el.querySelector('[data-ring]')
              const dot = el.querySelector('[data-dot]')
              const card = el.closest('[data-node-row]')?.querySelector('[data-card]')
              if (ring) {
                gsap.fromTo(ring, { scale: 1 }, { scale: 1.25, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.inOut' })
                gsap.fromTo(ring, { boxShadow: `0 0 0px ${HEAD_GLOW}` }, { boxShadow: `0 0 22px ${HEAD_GLOW}`, duration: 0.5, clearProps: 'boxShadow' })
              }
              if (dot) gsap.to(dot, { opacity: 1, duration: 0.3 })
              if (card) {
                gsap.fromTo(card, { y: 30, opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power3.out' })
              }
            }
          })
        }
      }

      rebuild = () => {
        measure()
        litCount = 0
        setLit(nodeEls, false)
        setLit(cards, false)
        nodeEls.forEach((el) => {
          const dot = el.querySelector('[data-dot]')
          if (dot) gsap.set(dot, { opacity: 0.3 })
        })
        // Cards pre-hidden; revealed as the tip passes their node. (With JS
        // off / reduced motion they are never hidden — DOM order stays readable.)
        gsap.set(cards, { y: 30, opacity: 0, clipPath: 'inset(0 0 100% 0)' })
        st?.kill()
        st = ScrollTrigger.create({
          trigger: rows,
          start: 'top 70%',
          end: 'bottom 60%',
          scrub: 0.6,
          onUpdate: onScrub,
          onRefresh: (self) => onScrub(self),
          // Tip reaches the last node exactly at progress 1, regardless of
          // where the trigger's end lands in the viewport.
        })
        // Safety: once the section bottom is above 60% of the viewport, force
        // the fully-drawn end state (head at node 10, all rings lit).
        ScrollTrigger.create({
          trigger: rows,
          start: 'bottom 55%',
          end: 'max',
          onEnter: () => {
            litCount = fractions.length
            nodeEls.forEach((el) => setLit([el], true))
            // Reveal any cards the fast scroll skipped past.
            gsap.to(cards, {
              y: 0,
              opacity: 1,
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.5,
              stagger: 0.05,
              ease: 'power3.out',
              overwrite: 'auto',
            })
            main.style.strokeDashoffset = '0'
            const pt = main.getPointAtLength(total)
            head.style.transform = `translate(${pt.x - 7}px, ${pt.y - 7}px)`
          },
        })
      }

      rebuild()

      // Rebuild on resize + after fonts settle (TRD §5).
      resizeObserver = new ResizeObserver(() => {
        rebuild()
        ScrollTrigger.refresh()
      })
      resizeObserver.observe(rows)
      document.fonts?.ready.then(() => {
        rebuild()
        ScrollTrigger.refresh()
      })

      return () => {
        st?.kill()
        resizeObserver?.disconnect()
        gsap.killTweensOf([nodeEls, cards].flat() as gsap.TweenTarget)
      }
    },
    { scope: rootRef, dependencies: [reducedMotion, isMobile] },
  )

  const items = JOURNEY_ITEMS

  return (
    <section ref={rootRef} id="journey" className="mx-auto max-w-5xl px-4 py-24">
      <SectionHeading kicker="Journey" title="What I did, and when" />

      <ul ref={rowsRef} className="relative">
        {/* The SVG trace sits behind the cards; spans the list's full box. */}
        <svg
          ref={svgRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="journey-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3DB9AC" />
              <stop offset="1" stopColor="#41DF97" />
            </linearGradient>
          </defs>
          <path
            ref={ghostRef}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            ref={mainRef}
            fill="none"
            stroke="url(#journey-grad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {items.map((item, i) => (
          <JourneyNode key={item.n} item={item} side={(i % 2 === 0 ? 0 : 1) as 0 | 1} isMobile={isMobile} />
        ))}

        {/* Head dot (glowing mint tip) — desktop + mobile, motion only. */}
        <div
          ref={headRef}
          aria-hidden
          className={`absolute z-20 h-3.5 w-3.5 rounded-full bg-brand-mint ${reducedMotion ? 'hidden' : ''
            }`}
          style={{ boxShadow: `0 0 14px 4px ${HEAD_GLOW}, 0 0 34px 10px rgba(65,223,151,0.25)`, top: 0, left: 0 }}
        />
      </ul>
    </section>
  )
}
