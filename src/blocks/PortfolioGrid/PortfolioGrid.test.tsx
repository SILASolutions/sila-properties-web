import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PortfolioGridBlock } from './Component'
import { portfolioGridSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
  getCollection: async () => {
    const { PROJECTS } = await import('@/seed/projects')
    const { projectDoc } = await import('@/seed/project-docs')
    return PROJECTS.map((p) => projectDoc(p.slug))
  },
}))

afterEach(cleanup)

describe('PortfolioGrid block', () => {
  it('sets a card per project and tabs that show one category at a time', async () => {
    const { container } = render(
      await PortfolioGridBlock({ ...portfolioGridSeed, locale: 'en', isFirst: false }),
    )
    const cards = container.querySelectorAll('.pfg-g > li')
    expect(cards).toHaveLength(6)
    expect(cards[0]?.querySelector('h2')?.textContent).toBe('30 Little Gibbs')
    expect(cards[1]?.querySelector('.pfg-k')?.textContent).toBe('Second Homes · Saral')
    expect(cards[0]?.querySelector('a')?.getAttribute('href')).toBe('/projects/30-little-gibbs')
    // The Collective has no photo yet: the lattice with "Render to follow".
    expect(cards[5]?.querySelector('.pfg-tbc')?.textContent).toBe('Render to follow')

    const tabs = screen.getAllByRole('button').map((b) => b.textContent)
    expect(tabs).toEqual([
      'All (06)',
      'City Residences (03)',
      'Second Homes (02)',
      'Grade A Workplaces (01)',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Second Homes (02)' }))
    const shown = [...cards].filter((li) => !(li as HTMLElement).hidden)
    expect(shown.map((li) => li.querySelector('h2')?.textContent)).toEqual([
      'Inner Circle',
      'The Collective',
    ])
    expect(
      screen.getByRole('button', { name: 'Second Homes (02)' }).getAttribute('aria-pressed'),
    ).toBe('true')
  }, 30_000)
})
