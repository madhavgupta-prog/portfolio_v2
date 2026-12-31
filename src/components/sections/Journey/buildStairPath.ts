/**
 * Staircase/snake SVG path for the Journey timeline (Design §4).
 * Node centres alternate left/right edge; between nodes the line drops to the
 * mid-gap, steps across to the opposite edge, drops again to the next node.
 * Corners are rounded with quadratic curves (same feel as the MG logo).
 * The result is ONE continuous, never-backtracking polyline.
 */

export interface StairNode {
  x: number
  y: number
}

/** Horizontal inset from the container edge to the node centre (desktop). */
export const EDGE_INSET = 34

/**
 * @param nodes node centres in order (alternating x sides, increasing y)
 * @param width container width — left/right edges are `EDGE_INSET` and `width - EDGE_INSET`
 */
export function buildStairPath(nodes: StairNode[], width: number): string {
  if (nodes.length === 0) return ''
  if (nodes.length === 1) return `M ${nodes[0].x} ${nodes[0].y}`

  const left = EDGE_INSET
  const right = width - EDGE_INSET
  // Snap node x onto the true edges (alternating).
  const pts = nodes.map((n, i) => ({ ...n, x: i % 2 === 0 ? left : right }))

  // Waypoints: node_i → (col_i, midY) → (col_{i+1}, midY) → node_{i+1} …
  // Between two nodes the intermediate points are exactly 3; consecutive
  // segments always turn 90°, so we can round every corner uniformly.
  const corner = Math.min(
    26,
    ...pts.slice(1).map((p, i) => Math.abs(p.y - pts[i].y) / 3),
  )

  const wp: Array<{ x: number; y: number }> = []
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const midY = (a.y + b.y) / 2
    if (i === 0) wp.push({ x: a.x, y: a.y })
    wp.push({ x: a.x, y: midY })
    wp.push({ x: b.x, y: midY })
    wp.push({ x: b.x, y: b.y })
  }

  // Round corners: for each interior waypoint, trim r along both adjacent
  // runs and bridge with a quadratic through the waypoint itself.
  let d = `M ${wp[0].x} ${wp[0].y}`
  for (let i = 1; i < wp.length - 1; i++) {
    const p = wp[i - 1]
    const c = wp[i]
    const n = wp[i + 1]
    // Unit vectors of the incoming and outgoing runs.
    const inLen = Math.hypot(c.x - p.x, c.y - p.y)
    const outLen = Math.hypot(n.x - c.x, n.y - c.y)
    const rIn = Math.min(corner, inLen / 2)
    const rOut = Math.min(corner, outLen / 2)
    const pin = {
      x: c.x - ((c.x - p.x) / inLen) * rIn,
      y: c.y - ((c.y - p.y) / inLen) * rIn,
    }
    const pout = {
      x: c.x + ((n.x - c.x) / outLen) * rOut,
      y: c.y + ((n.y - c.y) / outLen) * rOut,
    }
    d += ` L ${pin.x.toFixed(2)} ${pin.y.toFixed(2)}`
    d += ` Q ${c.x} ${c.y} ${pout.x.toFixed(2)} ${pout.y.toFixed(2)}`
  }
  const last = wp[wp.length - 1]
  d += ` L ${last.x} ${last.y}`
  return d
}

/**
 * Mobile variant: one vertical rail down the left; at each card's centre the
 * pen juts right into the card's edge (a stub) and returns to the rail, so the
 * line stays continuous and never crosses a card.
 */
export function buildRailPath(
  nodes: StairNode[],
  width: number,
  cardLefts: number[],
): string {
  if (nodes.length === 0) return ''
  const x = EDGE_INSET
  let d = `M ${x} ${nodes[0].y}`
  nodes.forEach((n, i) => {
    const stub = Math.min(cardLefts[i] ?? x + 24, width - 8)
    if (stub > x + 4) {
      d += ` L ${x} ${n.y} L ${stub} ${n.y} L ${x} ${n.y}`
    } else {
      d += ` L ${x} ${n.y}`
    }
  })
  return d
}
