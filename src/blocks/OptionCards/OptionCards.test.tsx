import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { OptionCardsBlock } from './Component'
import { optionCardsSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('OptionCards block', () => {
  it('draws the two options, revealed one after the other', async () => {
    const { container } = render(
      await OptionCardsBlock({ ...optionCardsSeed, locale: 'en', isFirst: false }),
    )
    const options = [...container.querySelectorAll<HTMLElement>('.opt > div')]
    expect(options).toHaveLength(2)
    expect(options.map((o) => o.style.getPropertyValue('--rd'))).toEqual(['0ms', '80ms'])
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
    expectOnlyFieldText(container, optionCardsSeed)
  })
})
