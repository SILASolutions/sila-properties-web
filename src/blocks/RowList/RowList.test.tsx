import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resolveStatTokens } from '@/lib/stat-tokens'
import { STAT_VALUES } from '@/seed/stats'

import { expectOnlyFieldText } from '../test-utils'
import { RowListBlock } from './Component'
import { rowListModelSeed, rowListPriceSeed, rowListSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => (await import('@/seed/stats')).STAT_VALUES,
}))

afterEach(cleanup)

const renderRows = async (seed = rowListSeed) =>
  render(await RowListBlock({ ...seed, locale: 'en', isFirst: false }))
const indexes = ['01', '02', '03', '04', '05', '06', '07']

describe('RowList block', () => {
  it('rules seven numbered rows under a full-width title', async () => {
    const { container } = await renderRows()
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('wide')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(7)
    expect(container.querySelectorAll('.rows .row.rv.rl')).toHaveLength(7)
    expectOnlyFieldText(container, rowListSeed, indexes)
  })

  it('draws the 4M model beside the title', async () => {
    const { container } = await renderRows(rowListModelSeed)
    expect(container.querySelector('.shd .sx .m4')).not.toBeNull()
    expect(container.textContent).toContain('1,000+ trained and certified')
  })

  it('attaches the price scale, its ends from Stats', async () => {
    const { container } = await renderRows(rowListPriceSeed)
    const scale = container.querySelector('.row .scale')
    expect(scale?.textContent).toContain('INR 50')
    expect(scale?.textContent).toContain('INR 1,000')
    expectOnlyFieldText(container, rowListPriceSeed, indexes, (t) =>
      resolveStatTokens(t, STAT_VALUES),
    )
  })
})
