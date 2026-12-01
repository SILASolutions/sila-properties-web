import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { RowListBlock } from './Component'
import { rowListSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => (await import('@/seed/stats')).STAT_VALUES,
}))

afterEach(cleanup)

const renderRows = async (seed = rowListSeed) =>
  render(await RowListBlock({ ...seed, locale: 'en', isFirst: false }))
const indexes = ['01', '02', '03']

describe('RowList block', () => {
  it('rules three numbered rows under a full-width title', async () => {
    const { container } = await renderRows()
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('wide')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
    expect(container.querySelectorAll('.rows .row.rv.rl')).toHaveLength(3)
    expectOnlyFieldText(container, rowListSeed, indexes)
  })
})
