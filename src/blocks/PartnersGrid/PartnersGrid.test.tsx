import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { PartnersGridBlock } from './Component'
import { partnersGridSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('PartnersGrid block', () => {
  it('sets a cell per partner: discipline, logo or name, and project', async () => {
    const { container } = render(
      await PartnersGridBlock({ ...partnersGridSeed, locale: 'en', isFirst: false }),
    )
    const cells = container.querySelectorAll('.ptn > li')
    expect(cells).toHaveLength(12)
    // A logo is named for its partner; without one, the name is set in the display face.
    expect(cells[0]?.querySelector('img')?.getAttribute('alt')).toBe('Architect Hafeez Contractor')
    expect(cells[4]?.querySelector('.t32')?.textContent).toBe('Pinakin Patel')
    expect(cells[0]?.querySelector('.cap')?.textContent).toBe('Architecture')
    expectOnlyFieldText(container, partnersGridSeed)
  })
})
