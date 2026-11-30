import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { HomeHeroBlock } from './Component'
import { homeHeroSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('HomeHero block', () => {
  it('sets the title in lines over the photo, with the line, two buttons and the caption', async () => {
    const { container } = render(
      await HomeHeroBlock({ ...homeHeroSeed, locale: 'en', isFirst: true }),
    )
    const section = container.querySelector('section')!
    expect(section.className).toContain('hh')
    expect(section.className).toContain('dark')
    const h1 = container.querySelector('h1.t128')!
    expect([...h1.querySelectorAll('.line')].map((l) => l.textContent)).toEqual([
      'FURTHER',
      'TOGETHER.',
    ])
    expect(container.querySelector('.gl')).not.toBeNull()
    expect(container.querySelectorAll('.btns a.btn')).toHaveLength(2)
    expect(container.querySelector('.hh-cap')?.textContent).toContain('30 Little Gibbs')
    expectOnlyFieldText(container, homeHeroSeed)
  })

  it('takes an h2 when it is not the first block', async () => {
    const { container } = render(
      await HomeHeroBlock({ ...homeHeroSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('h1')).toBeNull()
    expect(container.querySelector('h2.t128')).not.toBeNull()
  })
})
