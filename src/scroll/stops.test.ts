import { describe, expect, it } from 'vitest'

import { computeStops, nearestRest, nextMove, type SnapNode } from './stops'

const VH = 900
const section = (
  top: number,
  height: number,
  mode: 'auto' | 'start' | 'off' = 'auto',
): SnapNode => ({
  kind: 'section',
  top,
  height,
  mode,
})

describe('computeStops', () => {
  it('gives each viewport-sized section a stop', () => {
    const nodes = [section(0, 900), section(900, 900), section(1800, 900)]
    expect(computeStops(nodes, VH, 2700)).toEqual([
      { top: 0, end: 0 },
      { top: 900, end: 900 },
      { top: 1800, end: 1800 },
    ])
  })

  it('lets a tall section scroll freely until its bottom meets the viewport bottom', () => {
    const nodes = [section(0, 900), section(900, 2000), section(2900, 900)]
    expect(computeStops(nodes, VH, 3800)[1]).toEqual({ top: 900, end: 2000 })
  })

  it('merges a short section (under 45% of the viewport) with the next', () => {
    const nodes = [section(0, 900), section(900, 300), section(1200, 900)]
    expect(computeStops(nodes, VH, 2100)).toEqual([
      { top: 0, end: 0 },
      // The CTA band and the section after it: 1200 tall, so 300 of free scroll.
      { top: 900, end: 1200 },
    ])
  })

  it("keeps a short section's own stop when its mode is start, and skips mode off", () => {
    const nodes = [section(0, 900), section(900, 300, 'start'), section(1200, 900, 'off')]
    expect(computeStops(nodes, VH, 2100)).toEqual([
      { top: 0, end: 0 },
      { top: 900, end: 1200 },
    ])
  })

  it('adds a stop per horizontal story step, then continues below the story', () => {
    const nodes: SnapNode[] = [
      section(0, 900),
      { kind: 'story', top: 900, offsets: [0, 1123, 2822, 4000] },
      // The story is hmax + 1 viewport tall: 4000 + 900.
      section(5800, 900),
    ]
    const stops = computeStops(nodes, VH, 6700)
    expect(stops.map((s) => s.top)).toEqual([0, 900, 2023, 3722, 4900, 5800])
    // Story steps are points: the track moves between them, the page never rests in between.
    for (const stop of stops.slice(1, 5)) expect(stop.end).toBe(stop.top)
  })

  it('reaches the footer after a story that ends the page', () => {
    // A sideways page: its sections are the story; the footer (500 tall) follows it.
    const nodes = [{ kind: 'story' as const, top: 0, offsets: [0, 1440, 2880] }]
    const stops = computeStops(nodes, VH, 2880 + VH + 500)
    expect(stops.map((s) => s.top)).toEqual([0, 1440, 2880, 2880 + 500])
    // Without a footer (the home page on desktop), the story's last step is the last stop.
    expect(computeStops(nodes, VH, 2880 + VH).map((s) => s.top)).toEqual([0, 1440, 2880])
  })

  it('ignores hidden sections (display: none), wherever they sort', () => {
    // The story's contact panel is hidden on phones: it measures 0 tall at the top of the page.
    const nodes = [section(0, 720), section(720, 480), section(1200, 900), section(0, 0)]
    expect(computeStops(nodes, 664, 2100).map((s) => s.top)).toEqual([0, 720, 1200])
  })

  it('lets the footer after the last section be reached', () => {
    // The last section is followed by 640px of footer that isn't a section.
    const stops = computeStops([section(0, 900), section(900, 900)], VH, 2440)
    expect(stops.at(-1)).toEqual({ top: 900, end: 1540 })
  })

  it('never puts a stop past the end of the page', () => {
    const stops = computeStops([section(0, 900), section(900, 500)], VH, 1400)
    expect(stops.at(-1)!.top).toBeLessThanOrEqual(500)
  })
})

describe('nextMove', () => {
  const stops = computeStops([section(0, 900), section(900, 2000), section(2900, 900)], VH, 3800)

  it('steps to the next stop', () => {
    expect(nextMove(stops, 0, 1)).toEqual({ kind: 'snap', y: 900, index: 1 })
  })

  it('scrolls freely inside a tall stop, then steps on from its bottom edge', () => {
    expect(nextMove(stops, 900, 1)).toEqual({ kind: 'free', index: 1 })
    expect(nextMove(stops, 1500, 1)).toEqual({ kind: 'free', index: 1 })
    expect(nextMove(stops, 2000, 1)).toEqual({ kind: 'snap', y: 2900, index: 2 })
  })

  it('going up into a tall stop lands at its bottom edge', () => {
    expect(nextMove(stops, 2900, -1)).toEqual({ kind: 'snap', y: 2000, index: 1 })
    expect(nextMove(stops, 1500, -1)).toEqual({ kind: 'free', index: 1 })
    expect(nextMove(stops, 900, -1)).toEqual({ kind: 'snap', y: 0, index: 0 })
  })

  it('stays put at either end', () => {
    expect(nextMove(stops, 0, -1)).toEqual({ kind: 'none' })
    expect(nextMove(stops, 2900, 1)).toEqual({ kind: 'none' })
  })

  it('from mid-way between stops, going up returns to the top of the current one', () => {
    const plain = computeStops([section(0, 900), section(900, 900)], VH, 1800)
    expect(nextMove(plain, 400, -1)).toEqual({ kind: 'snap', y: 0, index: 0 })
  })
})

describe('nearestRest', () => {
  const stops = computeStops([section(0, 900), section(900, 2000), section(2900, 900)], VH, 3800)
  it('keeps a position inside a tall stop and pulls others to the nearest stop', () => {
    expect(nearestRest(stops, 1500)).toBe(1500)
    expect(nearestRest(stops, 300)).toBe(0)
    expect(nearestRest(stops, 2200)).toBe(2000)
    expect(nearestRest(stops, 2700)).toBe(2900)
  })
})
