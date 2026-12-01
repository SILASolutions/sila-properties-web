import { describe, expect, it } from 'vitest'

import { storyOffsets } from './story-offsets'

const VW = 1440

describe('storyOffsets', () => {
  it('stops at each panel that fits the screen, then at the track end', () => {
    const panels = [0, 1, 2].map((i) => ({ left: i * VW, width: VW }))
    expect(storyOffsets(panels, VW, 2 * VW)).toEqual([0, VW, 2 * VW])
  })

  it('steps through a wide panel a screen at a time, then to its end (the home story)', () => {
    expect(storyOffsets([{ left: 0, width: 3000 }], VW, 1560)).toEqual([0, 1440, 1560])
    expect(storyOffsets([{ left: 0, width: 4000 }], VW, 2560)).toEqual([0, 1440, 2560])
  })

  it('starts each step of a sideways section at the first column the screen cuts', () => {
    // A heading column, then columns 330 wide and 24 apart from 680, as a row list's.
    const columns = Array.from({ length: 7 }, (_, i) => ({
      left: 680 + i * 354,
      right: 680 + i * 354 + 330,
    }))
    const items = [{ left: 40, right: 560 }, ...columns]
    const width = 680 + 7 * 354 - 24 + 160
    const offsets = storyOffsets([{ left: 0, width, items, margin: 40 }], VW, width - VW)
    // The third column (1388) is the first the screen's edge cuts; then the track's end.
    expect(offsets).toEqual([0, 1388 - 40, width - VW])
    // No column is cut at the left of a step; the end shows the last ones whole at the right.
    for (const x of offsets.slice(0, -1)) {
      expect(columns.some((c) => c.left < x + 40 && c.right > x + 40 + 1)).toBe(false)
    }
  })

  it('steps a screen at a time past the last item it would cut', () => {
    const items = [
      { left: 40, right: 560 },
      { left: 680, right: 2020 },
    ]
    expect(storyOffsets([{ left: 0, width: 5000, items, margin: 40 }], VW, 3560)).toEqual([
      0, 640, 2080, 3520, 3560,
    ])
  })

  it('leaves out an end step of less than a quarter screen', () => {
    const items = [
      { left: 40, right: 560 },
      { left: 680, right: 1700 },
    ]
    const panels = [
      { left: 0, width: 2200, items, margin: 40 },
      { left: 2200, width: VW },
    ]
    // The section's end (760) is 120 past its last step (640).
    expect(storyOffsets(panels, VW, 2200)).toEqual([0, 640, 2200])
  })
})
