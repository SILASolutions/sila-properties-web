import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { Model4MBlock } from './Component'
import { model4MSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('Model4M block', () => {
  it('sets the four Ms beside the title', async () => {
    const { container } = render(
      await Model4MBlock({ ...model4MSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('WHY SILA MHE.')
    const m4 = container.querySelector('.shd .sx .m4')!
    expect(m4.getAttribute('aria-label')).toBe('The 4M Model')
    expectOnlyFieldText(container, model4MSeed, ['M', 'achine', 'an', 'aintenance', 'ethod'])
  })
})
