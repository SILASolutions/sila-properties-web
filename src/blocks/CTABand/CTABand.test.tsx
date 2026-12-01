import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { CTABandBlock } from './Component'
import { ctaBandSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('CTABand block', () => {
  it('sets the headline and an outline button on burgundy', async () => {
    const { container } = render(
      await CTABandBlock({ ...ctaBandSeed, locale: 'en', isFirst: false }),
    )
    const section = container.querySelector('section')!
    expect(section.className).toContain('dark')
    expect(section.className).toContain('ctab')
    expect(container.querySelector('p.t48.lead48')?.textContent).toBe(ctaBandSeed.headline)
    const button = container.querySelector('a.btn:not(.clay)')
    expect(button?.getAttribute('href')).toBe('/contact')
    expect(container.querySelector('h1, h2')).toBeNull()
    expectOnlyFieldText(container, ctaBandSeed)
  })
})
