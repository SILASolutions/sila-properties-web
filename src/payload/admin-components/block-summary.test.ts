import { describe, expect, it } from 'vitest'

import { blockSummary } from './block-summary'

describe('blockSummary', () => {
  it('names a section by its heading: the label first, then the title', () => {
    expect(
      blockSummary({ header: { label: 'Who we are', title: 'INTEGRATED REAL ESTATE.' } }),
    ).toBe('Who we are')
    expect(blockSummary({ header: { title: 'OUR SERVICES.' } })).toBe('OUR SERVICES.')
  })

  it('falls back to the section’s own label, title or lead line', () => {
    expect(blockSummary({ label: 'Approach', title: 'THE SILA WAY.' })).toBe('Approach')
    expect(blockSummary({ title: 'READY TO MOVE\nFURTHER?' })).toBe('READY TO MOVE FURTHER?')
    expect(blockSummary({ lead: 'Facility Management is where SILA began.' })).toBe(
      'Facility Management is where SILA began.',
    )
  })

  it('shortens a long line, and says nothing when there are no words', () => {
    const long = 'A'.repeat(80)
    expect(blockSummary({ title: long })).toHaveLength(60)
    expect(blockSummary({ title: long })?.endsWith('…')).toBe(true)
    expect(blockSummary({ image: 12 })).toBeNull()
    expect(blockSummary(null)).toBeNull()
  })
})
