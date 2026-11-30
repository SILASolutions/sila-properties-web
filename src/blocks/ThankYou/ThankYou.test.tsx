import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { ThankYouBlock } from './Component'
import { thankYouSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('ThankYou block', () => {
  it('sets the square, the title as the page heading, the line and two buttons', async () => {
    const { container } = render(
      await ThankYouBlock({ ...thankYouSeed, locale: 'en', isFirst: true }),
    )
    expect(container.querySelector('.ty-sq')).not.toBeNull()
    expect(container.querySelector('h1')?.textContent).toBe('THANK YOU')
    expect(container.querySelectorAll('.btns a.btn')).toHaveLength(2)
    expectOnlyFieldText(container, thankYouSeed)
  })
})
