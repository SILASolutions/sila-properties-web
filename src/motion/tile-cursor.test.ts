import { describe, expect, it } from 'vitest'

import { createPulls, cropOf, cubicBezier, DURATION, ease, pull, scaleFor } from './tile-cursor'
import type { Tile } from './tiles'

const tile = (over: Partial<Tile> = {}): Tile => ({
  left: 0,
  top: 0,
  size: 50.5,
  scale: 0.965,
  delay: 0,
  accent: false,
  bgX: 0,
  bgY: 0,
  ...over,
})

describe('the cursor’s pull on the tiles (ADR-0018, ADR-0029)', () => {
  it('eases as the site’s --ease does: fast out, settling late', () => {
    expect(ease(0)).toBe(0)
    expect(ease(1)).toBe(1)
    // cubic-bezier(.2, .75, .1, 1) is well past halfway a quarter of the way in.
    expect(ease(0.25)).toBeGreaterThan(0.7)
    expect(ease(0.5)).toBeGreaterThan(ease(0.25))
    // A linear curve is the identity.
    const linear = cubicBezier(0, 0, 1, 1)
    for (const p of [0.1, 0.33, 0.8]) expect(linear(p)).toBeCloseTo(p, 4)
  })

  it('pulls hardest under the cursor, in steps of 0.05, nothing far away', () => {
    const sigma2 = 2 * (50 * 1.25) ** 2
    expect(pull(0, 0, sigma2)).toBe(1)
    expect((pull(40, 0, sigma2) * 20) % 1).toBe(0)
    expect(pull(400, 0, sigma2)).toBe(0)
    expect(scaleFor(tile(), 1)).toBeCloseTo(0.965 * 0.55)
  })

  it('eases each tile from where it is to its new pull, then rests', () => {
    const pulls = createPulls(2)
    expect(pulls.aim(0, 1, 0)).toBe(true)
    expect(pulls.aim(0, 1, 10)).toBe(false)
    expect(pulls.at(0, DURATION / 2)).toBeGreaterThan(0.5)
    // Retargeted halfway: it starts back from where it had got to.
    const halfway = pulls.at(0, DURATION / 2)
    pulls.aim(0, 0, DURATION / 2)
    expect(pulls.at(0, DURATION / 2)).toBeCloseTo(halfway)
    expect(pulls.moving(DURATION / 2)).toEqual([0])
    expect(pulls.moving(DURATION * 2)).toEqual([0])
    expect(pulls.still).toBe(true)
    expect(pulls.closed).toBe(true)
    expect(pulls.at(0, DURATION * 2)).toBe(0)
  })

  it('crops the photo as the tile’s CSS background does', () => {
    // A 2000 × 1000 photo drawn at 1000 × 500: the tile at (100, 50) shows (200, 100) onwards.
    expect(
      cropOf(
        tile({ bgX: -100, bgY: -50, size: 50 }),
        { bgWidth: 1000, bgHeight: 500 },
        [2000, 1000],
      ),
    ).toEqual([200, 100, 100, 100])
  })
})
