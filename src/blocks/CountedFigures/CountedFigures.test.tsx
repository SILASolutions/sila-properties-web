import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resolveStatTokens } from '@/lib/stat-tokens'
import { STAT_VALUES } from '@/seed/stats'

import { expectOnlyFieldText } from '../test-utils'
import { CountedFiguresBlock } from './Component'
import { countedFiguresSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => (await import('@/seed/stats')).STAT_VALUES,
}))

afterEach(cleanup)

describe('CountedFigures block', () => {
  it('draws each figure with its counted squares and unit', async () => {
    const { container } = render(
      await CountedFiguresBlock({ ...countedFiguresSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'NURTURING THE NEXT GENERATION.',
    )
    const figures = container.querySelectorAll('.fdn .fg')
    expect(figures).toHaveLength(2)
    expect(figures[0]?.querySelector('.f120')?.textContent).toBe('1,200+')
    expect(figures[0]?.querySelectorAll('.gl b')).toHaveLength(120)
    expect(figures[1]?.querySelectorAll('.gl b')).toHaveLength(45)
    expect(figures[0]?.querySelector('.cap')?.textContent).toBe('1 square = 10 children')
    expect(container.textContent).toContain('supported over 1,200 children')
  })

  it('shows only text from its fields and Stats', async () => {
    const { container } = render(
      await CountedFiguresBlock({ ...countedFiguresSeed, locale: 'en', isFirst: false }),
    )
    expectOnlyFieldText(container, countedFiguresSeed, [], (t) => resolveStatTokens(t, STAT_VALUES))
  })
})
