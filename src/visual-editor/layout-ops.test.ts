import { describe, expect, it } from 'vitest'

import { duplicate, fresh, insert, move, moveTo, remove, type Section } from './layout-ops'

const layout: Section[] = [
  { blockType: 'heroField', id: 'a', title: 'ABOUT.' },
  { blockType: 'split', id: 'b', header: { title: 'WHO.' }, images: [{ id: 'b1', image: 3 }] },
  { blockType: 'enquiryBand', id: 'c' },
]

describe('the visual editor’s section changes', () => {
  it('moves a section up or down, and no further than the ends', () => {
    expect(move(layout, 1, -1).map((s) => s.id)).toEqual(['b', 'a', 'c'])
    expect(move(layout, 2, 1).map((s) => s.id)).toEqual(['a', 'b', 'c'])
  })

  it('moves a section to any place, as dragging it in the list does', () => {
    expect(moveTo(layout, 0, 2).map((s) => s.id)).toEqual(['b', 'c', 'a'])
    expect(moveTo(layout, 2, 0).map((s) => s.id)).toEqual(['c', 'a', 'b'])
    expect(moveTo(layout, 1, 9).map((s) => s.id)).toEqual(['a', 'c', 'b'])
    expect(moveTo(layout, 5, 0).map((s) => s.id)).toEqual(['a', 'b', 'c'])
  })

  it('duplicates a section with fresh row ids throughout', () => {
    const next = duplicate(layout, 1)
    const copy = next[2]!
    expect(next.map((s) => s.blockType)).toEqual(['heroField', 'split', 'split', 'enquiryBand'])
    expect(copy.id).toMatch(/^[0-9a-f]{24}$/)
    expect(copy.id).not.toBe('b')
    expect((copy.images as { id: string; image: number }[])[0]!.id).not.toBe('b1')
    expect((copy.images as { image: number }[])[0]!.image).toBe(3)
  })

  it('removes and inserts sections, leaving the old layout as it was', () => {
    expect(remove(layout, 0).map((s) => s.id)).toEqual(['b', 'c'])
    const added = insert(layout, 1, { blockType: 'intro', lead: 'Hello.' })
    expect(added.map((s) => s.blockType)).toEqual(['heroField', 'intro', 'split', 'enquiryBand'])
    expect(added[1]!.id).toMatch(/^[0-9a-f]{24}$/)
    expect(layout).toHaveLength(3)
    expect(fresh({ blockType: 'x', rows: [{ title: 'A' }] }).rows).toEqual([{ title: 'A' }])
  })
})
