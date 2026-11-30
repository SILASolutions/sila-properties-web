/**
 * The site's easing for JavaScript animations, read from the `--ease` token so the snap
 * animation and the CSS transitions share one curve (CLAUDE.md motion rules).
 */

/** A CSS cubic-bezier(x1, y1, x2, y2) timing function (Newton's method, bisection fallback). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx

  const solve = (x: number) => {
    let t = x
    for (let i = 0; i < 8; i++) {
      const error = sampleX(t) - x
      if (Math.abs(error) < 1e-6) return t
      const slope = slopeX(t)
      if (Math.abs(slope) < 1e-6) break
      t -= error / slope
    }
    let lo = 0
    let hi = 1
    t = x
    while (hi - lo > 1e-7) {
      const v = sampleX(t)
      if (Math.abs(v - x) < 1e-6) return t
      if (x > v) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return t
  }

  return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : sampleY(solve(x)))
}

/** The --ease token's curve; the reference value if the token can't be read. */
export function readEase(): (t: number) => number {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--ease')
  const numbers = value
    .match(/cubic-bezier\(([^)]+)\)/)?.[1]
    ?.split(',')
    .map(Number)
  if (numbers?.length === 4 && numbers.every(Number.isFinite)) {
    const [x1, y1, x2, y2] = numbers as [number, number, number, number]
    return cubicBezier(x1, y1, x2, y2)
  }
  return cubicBezier(0.2, 0.75, 0.1, 1)
}
