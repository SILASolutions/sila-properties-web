/**
 * Snap stops (BLUEPRINT §5.1): where the page can come to rest. Pure, so the rules can be tested
 * with plain numbers:
 * - every top-level section starts a stop, unless it's shorter than 45% of the viewport (it
 *   merges with the section after it) or its snap mode is `off` (it joins the stop before);
 *   mode `start` always starts a stop;
 * - a stop taller than the viewport scrolls freely inside, from its top to the point where its
 *   bottom meets the bottom of the viewport;
 * - the horizontal story adds one stop per step of its track.
 */

export type SnapMode = 'auto' | 'start' | 'off'

export type SnapNode =
  | { kind: 'section'; top: number; height: number; mode: SnapMode }
  /** The pinned horizontal story: stops at `top + offset` for each track offset. */
  | { kind: 'story'; top: number; offsets: number[] }

export type Stop = {
  /** Document y where the stop starts. */
  top: number
  /** Where free scrolling inside it ends (equal to `top` when it fits the viewport). */
  end: number
}

/** Share of the viewport below which a section merges with the next (BLUEPRINT: 45svh). */
export const SHORT = 0.45

export function computeStops(nodes: SnapNode[], viewport: number, documentHeight: number): Stop[] {
  const maxScroll = Math.max(0, documentHeight - viewport)
  /** `point`: a story step, which never scrolls freely (the track moves between steps). */
  const starts: { y: number; point: boolean }[] = []
  let pendingShort: number | null = null

  for (const node of [...nodes].sort((a, b) => a.top - b.top)) {
    if (node.kind === 'story') {
      if (pendingShort !== null) starts.push({ y: pendingShort, point: false })
      pendingShort = null
      for (const offset of node.offsets) starts.push({ y: node.top + offset, point: true })
      // The section after the story starts its own stop, a viewport below the last step.
      continue
    }
    // Hidden sections (display: none on this screen size) take no part.
    if (node.mode === 'off' || node.height <= 0) continue
    const short = node.mode === 'auto' && node.height < viewport * SHORT
    if (short) {
      pendingShort ??= node.top
      continue
    }
    starts.push({ y: pendingShort ?? node.top, point: false })
    pendingShort = null
  }
  // Short sections at the very end join the stop before them.
  if (pendingShort !== null && starts.length === 0) starts.push({ y: pendingShort, point: false })
  // A story that ends the page (a sideways page, ADR-0021): what follows it, the footer, is one
  // more stop, at the page's end.
  const last = starts.at(-1)
  if (last?.point && maxScroll - last.y > 1) starts.push({ y: maxScroll, point: false })
  if (starts.length === 0) starts.push({ y: 0, point: false })

  // Clamp to the page, drop duplicates (keeping the first), and sort.
  const unique = new Map<number, boolean>()
  for (const { y, point } of starts) {
    const clamped = Math.min(Math.max(0, y), maxScroll)
    if (!unique.has(clamped)) unique.set(clamped, point)
  }
  const sorted = [...unique.entries()].sort((a, b) => a[0] - b[0])
  // Content before the first section belongs to the first stop.
  sorted[0]![0] = 0

  // Each stop runs to the next one (the last to the end of the page). Whole pixels: some
  // browsers (WebKit) round scroll positions, so a fractional stop could never be reached.
  return sorted.map(([top, point], i) => {
    const y = Math.round(top)
    if (point) return { top: y, end: y }
    const next = sorted[i + 1]?.[0] ?? documentHeight
    const end = Math.round(Math.min(Math.max(top, next - viewport), maxScroll))
    return { top: y, end: end - y < 2 ? y : end }
  })
}

/** Index of the stop the scroll position is in. */
export function stopIndexAt(stops: Stop[], y: number, epsilon = 2): number {
  let index = 0
  for (let i = 0; i < stops.length; i++) if (stops[i]!.top <= y + epsilon) index = i
  return index
}

export type Move =
  /** Animate to `y` (stop `index`). */
  | { kind: 'snap'; y: number; index: number }
  /** Inside a tall stop, away from its edge: scroll freely. */
  | { kind: 'free'; index: number }
  /** Already at the first or last position. */
  | { kind: 'none' }

/**
 * Where one step in `direction` goes from `y`. Going down from a tall stop's bottom edge reaches
 * the next stop's top; going up into a tall stop lands at its bottom edge, so it reads the same
 * way back up.
 */
export function nextMove(stops: Stop[], y: number, direction: 1 | -1, epsilon = 2): Move {
  const i = stopIndexAt(stops, y, epsilon)
  const current = stops[i]!
  if (direction > 0) {
    if (y < current.end - epsilon) return { kind: 'free', index: i }
    const next = stops[i + 1]
    return next ? { kind: 'snap', y: next.top, index: i + 1 } : { kind: 'none' }
  }
  if (y > current.top + epsilon) {
    if (current.end > current.top && y <= current.end + epsilon) return { kind: 'free', index: i }
    return { kind: 'snap', y: current.top, index: i }
  }
  const previous = stops[i - 1]
  return previous ? { kind: 'snap', y: previous.end, index: i - 1 } : { kind: 'none' }
}

/** The resting position nearest to `y` (for restoring after a resize or a history jump). */
export function nearestRest(stops: Stop[], y: number): number {
  const stop = stops[stopIndexAt(stops, y)]!
  if (y <= stop.end) return Math.max(y, stop.top)
  const next = stops[stopIndexAt(stops, y) + 1]
  if (!next) return stop.end
  return y - stop.end < next.top - y ? stop.end : next.top
}
