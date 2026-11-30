import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { CycleBlock } from './Component'
import { cycleSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('Cycle block', () => {
  it('draws the three steps under the split heading', async () => {
    const { container } = render(await CycleBlock({ ...cycleSeed, locale: 'en', isFirst: false }))
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('h30')
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Monitor',
      'Benchmark',
      'Act',
    ])
    expect(container.querySelector('.cyc')).not.toBeNull()
    expectOnlyFieldText(container, cycleSeed, ['01', '02', '03'])
  })
})
