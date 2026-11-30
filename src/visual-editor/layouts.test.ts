import { describe, expect, it } from 'vitest'

import { BLOCK_SAMPLES } from '@/blocks/samples'

import { sectionsFor, STARTING_LAYOUTS } from './layouts'

describe('starting layouts for a new page', () => {
  it('are made of blocks that have samples, so each is drawn at once', () => {
    const sampled = new Set(BLOCK_SAMPLES.map(({ block }) => block.blockType))
    for (const layout of STARTING_LAYOUTS)
      for (const slug of layout.blocks) expect(sampled, `${layout.name}: ${slug}`).toContain(slug)
  })

  it('scroll down the page, as the SILA Properties design does (ADR-0001)', () => {
    expect(STARTING_LAYOUTS.filter((l) => l.sideways)).toEqual([])
  })

  it('give each section ids of its own', () => {
    const starters = { intro: { blockType: 'intro', id: 'x', lead: 'Hello.' } }
    const [a, b] = sectionsFor(['intro', 'intro'], starters)
    expect(a!.lead).toBe('Hello.')
    expect(a!.id).not.toBe('x')
    expect(a!.id).not.toBe(b!.id)
    expect(sectionsFor(['richText'], starters)[0]!.blockType).toBe('richText')
  })
})
