/** Where something lies along a story's track, in px from the track's start. */
export type Span = { left: number; right: number }

export type StoryPanel = {
  left: number
  width: number
  /**
   * For a panel wider than the screen, the spans of what it holds (its columns, cards and
   * pictures): each step then starts at the first one the screen's right edge cuts, so none is
   * cut at the left (a sideways page, ADR-0021). Without them, a step is a screen.
   */
  items?: Span[]
  /** The space kept before the item a step starts at: the page's margin. */
  margin?: number
}

/** A wide panel's end-aligned step is skipped when it would move less than this share of the screen. */
const MIN_STEP = 0.25

/** Where the step after `at` starts: the first item the screen's right edge cuts, or a screen on. */
function nextStep(at: number, viewport: number, items: Span[] | undefined, margin: number): number {
  const edge = at + viewport
  let first = Infinity
  for (const { left, right } of items ?? []) {
    // Cut by the edge or beyond it, and starting after this step's margin.
    if (right > edge + 0.5 && left > at + margin + 0.5) first = Math.min(first, left)
  }
  const next = first - margin
  // Nothing further, or an item wider than the screen: a screen at a time.
  return Number.isFinite(next) && next - at >= viewport * MIN_STEP ? next : edge
}

/** Track offsets to stop at: each panel's left edge, and steps through panels wider than the screen. */
export function storyOffsets(panels: StoryPanel[], viewport: number, maxOffset: number): number[] {
  const offsets: number[] = []
  const add = (x: number) => {
    const clamped = Math.min(Math.max(0, x), maxOffset)
    const last = offsets.at(-1)
    if (last === undefined || clamped - last > 0.5) offsets.push(clamped)
  }
  for (const { left, width, items, margin = 0 } of panels) {
    add(left)
    if (width <= viewport) continue
    const end = left + width - viewport
    for (let x = nextStep(left, viewport, items, margin); x < end;) {
      add(x)
      x = nextStep(x, viewport, items, margin)
    }
    const last = offsets.at(-1) ?? 0
    if (end - last > viewport * MIN_STEP) add(end)
  }
  add(maxOffset)
  return offsets
}
