/**
 * The tiles that shrink apart around a mouse cursor (ADR-0018), drawn on one canvas while the
 * cursor is over the photo (ADR-0029). The pull and its timing are the ones the CSS transitions
 * had: a gaussian around the cursor in steps of 0.05, each tile shrinking by up to 45% over 0.6s
 * with the site's easing.
 */
import type { Tile, TileLayout } from './tiles'

/** The site's easing, `--ease`: cubic-bezier(.2, .75, .1, 1) (CLAUDE.md motion rules). */
export const ease = cubicBezier(0.2, 0.75, 0.1, 1)

/** How long a tile takes to reach its new size, as the CSS transition did. */
export const DURATION = 600

/** A CSS cubic-bezier timing function: progress 0 → 1 in, eased progress out. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const x = (t: number) => ((ax * t + bx) * t + cx) * t
  const y = (t: number) => ((ay * t + by) * t + cy) * t
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  return (p: number): number => {
    if (p <= 0) return 0
    if (p >= 1) return 1
    // Newton's method for t where x(t) = p, then bisection if it stalls.
    let t = p
    for (let i = 0; i < 8; i++) {
      const error = x(t) - p
      if (Math.abs(error) < 1e-6) return y(t)
      const slope = dx(t)
      if (Math.abs(slope) < 1e-6) break
      t -= error / slope
    }
    let lo = 0
    let hi = 1
    t = p
    for (let i = 0; i < 30; i++) {
      if (x(t) < p) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return y(t)
  }
}

/** How far the cursor pulls a tile apart, 0 → 1, in steps of 0.05 (nothing under 0.03). */
export function pull(dx: number, dy: number, sigma2: number): number {
  const v = Math.exp(-(dx * dx + dy * dy) / sigma2)
  return v < 0.03 ? 0 : Math.round(v * 20) / 20
}

/** The scale a tile is drawn at for a pull: its own scale, less up to 45%. */
export const scaleFor = (tile: Tile, g: number) => tile.scale * (1 - 0.45 * g)

/**
 * Each tile's pull over time: retargeted as the cursor moves, eased from wherever it is to the
 * new pull, as a CSS transition is.
 */
export function createPulls(count: number) {
  const from = new Float32Array(count)
  const to = new Float32Array(count)
  const start = new Float64Array(count)
  const moving = new Set<number>()

  const at = (n: number, now: number) => {
    const p = (now - start[n]!) / DURATION
    return p >= 1 ? to[n]! : from[n]! + (to[n]! - from[n]!) * ease(p)
  }

  return {
    at,
    /** Sets a tile's new pull; true when it changed. */
    aim(n: number, target: number, now: number): boolean {
      if (to[n] === target) return false
      from[n] = at(n, now)
      to[n] = target
      start[n] = now
      moving.add(n)
      return true
    },
    /** The tiles still easing, then forgets those that have arrived. */
    moving(now: number): number[] {
      const list = [...moving]
      for (const n of list) if (now - start[n]! >= DURATION) moving.delete(n)
      return list
    },
    get still() {
      return moving.size === 0
    },
    /** Whether every tile is back to no pull. */
    get closed() {
      return moving.size === 0 && to.every((g) => g === 0)
    },
  }
}

/**
 * The part of the photo a tile shows, in the photo's own pixels: what its CSS background
 * (`background-size` and `-position`) crops.
 */
export function cropOf(
  tile: Tile,
  layout: Pick<TileLayout, 'bgWidth' | 'bgHeight'>,
  natural: [number, number],
): [number, number, number, number] {
  const rx = natural[0] / layout.bgWidth
  const ry = natural[1] / layout.bgHeight
  return [-tile.bgX * rx, -tile.bgY * ry, tile.size * rx, tile.size * ry]
}
