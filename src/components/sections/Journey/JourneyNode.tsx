import type { CSSProperties } from 'react'
import type { JourneyItem } from '../../../data/journey'
import { JourneyCard } from './JourneyCard'

interface JourneyNodeProps {
  item: JourneyItem
  /** 0 = left edge, 1 = right edge (desktop). Ignored on mobile. */
  side: 0 | 1
  isMobile: boolean
}

/**
 * One journey node: ring + dot on the line, card toward the inside.
 * The card's reveal is animated by the parent (data-card), the ring pulse by
 * [data-ring]/[data-dot]; both start "unlit" and are switched on when the
 * drawn tip reaches this node.
 */
export function JourneyNode({ item, side, isMobile }: JourneyNodeProps) {
  const ringWrap: CSSProperties | undefined = isMobile
    ? undefined
    : { gridTemplateColumns: side === 0 ? '68px 1fr' : '1fr 68px' }
  const ringCell = isMobile ? undefined : side === 0 ? 1 : 2
  const cardCell = isMobile ? undefined : side === 0 ? 2 : 1
  const ringJustify = isMobile ? 'items-center' : side === 0 ? 'justify-start' : 'justify-end'

  return (
    <li
      data-node-row
      className={
        isMobile
          ? 'grid grid-cols-[44px_1fr] items-stretch'
          : 'grid items-center'
      }
      style={ringWrap}
    >
      {/* Ring + dot */}
      <div
        style={ringCell ? { gridColumn: ringCell } : undefined}
        className={`relative z-10 flex ${ringJustify}`}
      >
        <span className="relative block h-[38px] w-[38px]" data-node>
          <span
            data-ring
            className="absolute inset-0 rounded-full border-2 border-brand-teal/60 bg-bg will-change-transform"
          />
          <span
            data-dot
            className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-mint opacity-30"
          />
        </span>
      </div>

      {/* Card toward the inside */}
      <div
        style={cardCell ? { gridColumn: cardCell } : undefined}
        className={
          isMobile
            ? 'pl-4 pb-10'
            : side === 0
              ? 'pl-6 pr-24'
              : 'pr-6 pl-24'
        }
      >
        <JourneyCard item={item} />
      </div>
    </li>
  )
}
