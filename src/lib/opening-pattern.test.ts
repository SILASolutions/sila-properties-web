import { describe, expect, it } from 'vitest'

import type { Page } from '@/payload-types'

import { openingPattern } from './opening-pattern'

const layout = (blocks: unknown[]) => blocks as Page['layout']

describe('openingPattern (the page veil’s pattern per page, ADR-0018)', () => {
  it('takes the opening hero’s pattern', () => {
    expect(openingPattern(layout([{ blockType: 'heroField', pattern: '2' }]))).toBe(2)
  })

  it('looks into the story’s panels when the page opens without one', () => {
    expect(
      openingPattern(
        layout([
          { blockType: 'richText' },
          { blockType: 'horizontalStory', panels: [{ blockType: 'storyIntro', pattern: '1' }] },
        ]),
      ),
    ).toBe(1)
  })

  it('gives the sites-grid home the reference’s pattern', () => {
    expect(openingPattern(layout([{ blockType: 'heroSitesGrid' }]))).toBe(2)
  })

  it('reads pattern 0, and ignores values that are no pattern', () => {
    expect(openingPattern(layout([{ blockType: 'heroField', pattern: '0' }]))).toBe(0)
    expect(openingPattern(layout([{ blockType: 'heroField', pattern: '' }]))).toBeNull()
    expect(openingPattern(layout([{ blockType: 'heroField', pattern: '7' }]))).toBeNull()
    expect(openingPattern(layout([{ blockType: 'richText' }]))).toBeNull()
    expect(openingPattern(null)).toBeNull()
  })
})
