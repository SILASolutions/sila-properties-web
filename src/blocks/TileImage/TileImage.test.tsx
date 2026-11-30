import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { TileImageBlock } from './Component'
import { tileImageSeed } from './seed'

afterEach(cleanup)

describe('TileImage block', () => {
  it('renders the tile mosaic at the reference’s image height, labelled by the alt text', () => {
    const { container } = render(<TileImageBlock {...tileImageSeed} locale="en" isFirst={false} />)
    const figure = container.querySelector('figure.tm.imgb')
    expect(figure).not.toBeNull()
    expect(figure?.getAttribute('aria-label')).toBe('A double-height lobby looking onto a garden')
    expect(container.querySelector('h1, h2')).toBeNull()
    expectOnlyFieldText(container, tileImageSeed)
  })

  it('keeps its empty frame while the photo is still to come (ADR-0008)', () => {
    const { container } = render(
      <TileImageBlock {...tileImageSeed} image={null} locale="en" isFirst={false} />,
    )
    const frame = container.querySelector('figure.tm.imgb')
    expect(frame).not.toBeNull()
    expect(frame?.getAttribute('aria-hidden')).toBe('true')
    expect(frame?.children).toHaveLength(0)
  })
})
