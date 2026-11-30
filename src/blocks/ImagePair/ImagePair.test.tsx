import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { ImagePairBlock } from './Component'
import { imagePairSeed, photoStripSeed } from './seed'

afterEach(cleanup)

const props = { locale: 'en' as const, isFirst: false }

describe('ImagePair block', () => {
  it('lays the pair out on the 12 columns, narrow then wide', () => {
    const { container } = render(<ImagePairBlock {...imagePairSeed} {...props} />)
    const figures = container.querySelectorAll<HTMLElement>('.pics figure')
    expect(figures).toHaveLength(2)
    // The reference's `grid-column: 1/5` and `5/13`.
    expect(figures[0]?.style.gridColumn.replace(/\s/g, '')).toBe('1/5')
    expect(figures[1]?.style.gridColumn.replace(/\s/g, '')).toBe('5/13')
    expect([...container.querySelectorAll('img')].map((img) => img.alt)).toEqual([
      'A welder at work on a steel frame',
      'A double-height lobby looking onto a garden',
    ])
  })

  it('draws the strip as a square per photo', () => {
    const { container } = render(<ImagePairBlock {...photoStripSeed} {...props} />)
    expect(container.querySelectorAll('.strip > figure')).toHaveLength(6)
  })

  it('shows only text from its fields', () => {
    const { container } = render(<ImagePairBlock {...imagePairSeed} {...props} />)
    expectOnlyFieldText(container, imagePairSeed)
    expect(container.querySelector('h1, h2')).toBeNull()
  })
})
