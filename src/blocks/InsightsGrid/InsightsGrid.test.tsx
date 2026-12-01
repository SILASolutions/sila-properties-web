import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { InsightsGridBlock } from './Component'
import { insightsGridSeed } from './seed'

const { words, store } = vi.hoisted(() => ({
  // Module Strings' insights words: each reads as its own key here.
  words: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
  store: { insights: [] as unknown[], where: undefined as unknown },
}))

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => ({ insights: words }),
  getCollection: async (_slug: string, _locale: string, options: { where?: unknown }) => {
    store.where = options.where
    return store.insights
  },
}))

const insight = (id: number, type: string, extra: Record<string, unknown> = {}) => ({
  id,
  title: `Insight ${id}`,
  slug: `insight-${id}`,
  type,
  excerpt: `About ${id}.`,
  publishedAt: '2026-11-01T10:00:00.000Z',
  ...extra,
})

afterEach(() => {
  cleanup()
  store.insights = []
})

const renderBlock = async (data: Record<string, unknown> = {}) =>
  render(
    await InsightsGridBlock({
      ...insightsGridSeed,
      ...data,
      locale: 'en',
      isFirst: false,
    } as never),
  )

describe('InsightsGrid block', () => {
  it('shows each insight as a card linked to its page, featured ones first', async () => {
    store.insights = [insight(1, 'article'), insight(2, 'case-study', { featured: true })]
    const { container } = await renderBlock()
    const cards = [...container.querySelectorAll('.igc')]
    expect(cards.map((card) => card.querySelector('h3')?.textContent)).toEqual([
      'Insight 2',
      'Insight 1',
    ])
    expect(screen.getByRole('link', { name: 'Insight 1' }).getAttribute('href')).toBe(
      '/insights/insight-1',
    )
    // Off the listing, every card is the same size.
    expect(cards[0]!.classList.contains('ft')).toBe(false)
    expect(cards[0]!.querySelector('.ict')?.textContent).toBe('caseStudy')
  })

  it('makes featured insights larger on the listing, with its tabs', async () => {
    store.insights = [insight(1, 'article'), insight(2, 'case-study', { featured: true })]
    const { container } = await renderBlock({ tabs: true })
    const [first, second] = [...container.querySelectorAll('.igc')]
    expect(first!.classList.contains('ft')).toBe(true)
    expect(first!.querySelector('.ict')?.textContent).toBe('caseStudy · featured')
    expect(second!.classList.contains('ft')).toBe(false)
  })

  it('filters by type with its tabs', async () => {
    store.insights = [insight(1, 'article'), insight(2, 'case-study'), insight(3, 'press')]
    const { container } = await renderBlock({ tabs: true })
    const visible = () =>
      [...container.querySelectorAll<HTMLElement>('.igc')].filter((card) => !card.hidden).length
    expect(visible()).toBe(3)
    fireEvent.click(screen.getByRole('tab', { name: 'caseStudies' }))
    expect(visible()).toBe(1)
    expect(screen.getByRole('tab', { name: 'caseStudies' }).getAttribute('aria-selected')).toBe(
      'true',
    )
    fireEvent.click(screen.getByRole('tab', { name: 'reports' }))
    expect(screen.getByRole('status').textContent).toBe('noneOfKind')
  })

  it('asks only for its division’s case studies on a division page', async () => {
    await renderBlock({ type: 'case-study', division: 3, emptyText: '' })
    expect(store.where).toEqual({
      and: [{ type: { equals: 'case-study' } }, { divisions: { in: [3] } }],
    })
  })

  it('shows nothing at all when it has nothing and no line for that', async () => {
    const { container } = await renderBlock({ emptyText: '' })
    expect(container.innerHTML).toBe('')
  })
})
