import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MILESTONES } from '@/seed/company'

import { TimelineBlock } from './Component'
import { timelineSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => (await import('@/seed/stats')).STAT_VALUES,
  getCollection: async () => (await import('@/seed/company')).MILESTONES,
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
}))

afterEach(cleanup)

describe('Timeline block', () => {
  it('sets the heading on burgundy, the year column and the milestones in order', async () => {
    const { container } = render(
      await TimelineBlock({ ...timelineSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('dark')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('OUR JOURNEY')
    const items = container.querySelectorAll('.jy-l li')
    expect(items).toHaveLength(MILESTONES.length)
    expect(items[0]?.querySelector('h3')?.textContent).toBe(MILESTONES[0]!.year)
    // The first year shows until the page scrolls; a square per year up to the last.
    expect(container.querySelector('.jy-y')?.textContent).toBe(MILESTONES[0]!.year)
    const span = Number(MILESTONES.at(-1)!.year) - Number(MILESTONES[0]!.year)
    expect(container.querySelectorAll('.jy-q b')).toHaveLength(span)
    expect(container.querySelector('.jy-c')?.textContent).toContain(
      `01 / ${String(MILESTONES.length).padStart(2, '0')}`,
    )
  }, 30_000)
})
