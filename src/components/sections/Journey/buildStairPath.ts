/**
 * Staircase/snake SVG path for the Journey timeline (Design §4).
 * Node centres alternate left/right edge; between nodes the line drops to the
 * mid-gap, steps across to the opposite edge, drops again to the next node.
 * Corners are rounded with quadratic curves (same feel as the MG logo).
 */

export interface StairNode {
  x: number
  y: number
}

/** Horizontal inset from the container edge to the node centre (desktop). */
export const EDGE_INSET = 34
/** Corner rounding radius at each step (px). */
const CORNER_R = 26

/**
 * @param nodes node centres in order (alternating x sides, increasing y)
 * @param width container width — left/right edges are `EDGE_INSET` and `width - EDGE_INSET`
 */
export function buildStairPath(nodes: StairNode[], width: number): string {
  if (nodes.length === 0) return ''
  if (nodes.length === 1) return `M ${nodes[0].x} ${nodes[0].y}`

  const left = EDGE_INSET
  const right = width - EDGE_INSET
  const r = Math.min(CORNER_R, (nodes[1].y - nodes[0].y) / 2)

  // Snap node x onto the true edges so corners are symmetric.
  const pts = nodes.map((n, i) => ({
    ...n,
    x: i % 2 === 0 ? left : right,
  }))

  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1]
    const cur = pts[i]
    const midY = (prev.y + cur.y) / 2
    const dir = cur.x > prev.x ? 1 : -1 // horizontal step direction

    // vertical to mid-gap − r
    d += ` L ${prev.x} ${midY - r * dir * 0}`
    d += ` L ${prev.x} ${midY - r}`
    // rounded corner onto the horizontal step
    d += ` Q ${prev.x} ${midY} ${prev.x + dir * r} ${midY}`
    // horizontal across (minus the outgoing corner)
    d += ` L ${cur.x - dir * r} ${midY}`
    // rounded corner down toward the node
    d += ` Q ${cur.x} ${midY} ${cur.x} ${midY + r}`
    // vertical down to the node centre
    d += ` L ${cur.x} ${cur.y}`
  }
  return d
}
