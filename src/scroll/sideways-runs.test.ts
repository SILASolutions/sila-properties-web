import { describe, expect, it } from 'vitest'

import { sidewaysRuns } from './sideways-runs'

const blocks = (...types: string[]) => types.map((blockType) => ({ blockType }))
const shape = (types: string[]) =>
  sidewaysRuns(blocks(...types)).map((run) => [
    run.sideways ? 'sideways' : 'down',
    run.blocks.map((block) => block.blockType).join(' '),
  ])

describe('sidewaysRuns', () => {
  it('runs the timeline down the page, between the sideways runs (About)', () => {
    expect(
      shape([
        'heroField',
        'split',
        'statGroups',
        'values',
        'timeline',
        'leadersSlider',
        'enquiryBand',
      ]),
    ).toEqual([
      ['sideways', 'heroField split statGroups values'],
      ['down', 'timeline'],
      ['sideways', 'leadersSlider enquiryBand'],
    ])
  })

  it('keeps a page without a timeline in one sideways run', () => {
    expect(shape(['heroField', 'split', 'enquiryBand'])).toEqual([
      ['sideways', 'heroField split enquiryBand'],
    ])
  })

  it('runs long text down the page too', () => {
    expect(shape(['heroField', 'richText', 'timeline', 'enquiryBand'])).toEqual([
      ['sideways', 'heroField'],
      ['down', 'richText timeline'],
      ['sideways', 'enquiryBand'],
    ])
  })

  it('handles a timeline at either end, and none at all', () => {
    expect(shape(['timeline', 'split'])).toEqual([
      ['down', 'timeline'],
      ['sideways', 'split'],
    ])
    expect(shape(['split', 'timeline'])).toEqual([
      ['sideways', 'split'],
      ['down', 'timeline'],
    ])
    expect(shape([])).toEqual([])
  })
})
