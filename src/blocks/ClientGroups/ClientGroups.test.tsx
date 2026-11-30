import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { textNodes } from '../test-utils'
import { ClientGroupsBlock, projectLine } from './Component'
import { clientGroupsSeed } from './seed'

const { store } = vi.hoisted(() => ({
  store: { projects: [] as unknown[], clients: [] as unknown[] },
}))

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getCollection: async (slug: string) => (slug === 'projects' ? store.projects : store.clients),
}))

afterEach(() => {
  cleanup()
  store.projects = []
  store.clients = []
})

const stamp = { createdAt: 'c', updatedAt: 'u' }

describe('ClientGroups block', () => {
  it('counts each group in squares and lists its projects with their cities', async () => {
    const { container } = render(
      await ClientGroupsBlock({ ...clientGroupsSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('A PORTFOLIO OF EXCELLENCE.')
    const groups = container.querySelectorAll('.cl > .clr')
    expect(groups).toHaveLength(13)
    const commercial = groups[0]!
    expect(commercial.querySelector('h3')?.textContent).toBe('Commercial')
    expect(commercial.querySelectorAll('.ct .gl b')).toHaveLength(7)
    expect(commercial.querySelector('.ct .cap')?.textContent).toBe('07')
    const first = commercial.querySelector('.pc')!
    expect(first.querySelector('.nm')?.textContent).toBe('Godrej One & Godrej Two')
    expect(first.querySelector('.c')?.textContent).toBe('Mumbai')
    // Client names follow, as plain rows.
    expect(groups[6]?.classList.contains('nm')).toBe(true)
    expect(groups[6]?.querySelectorAll('.bn li')).toHaveLength(9)
  })

  it('shows each project and client as its collection holds it now, leaving out unpublished ones', async () => {
    store.projects = [
      { id: 1, name: 'Altimus Tower', city: 'Mumbai', slug: 'altimus', ...stamp },
      { id: 2, name: 'Taj, Pilibhit House', city: null, slug: 'taj', ...stamp },
    ]
    store.clients = [{ id: 7, name: 'Godrej Properties', ...stamp }]
    const { container } = render(
      await ClientGroupsBlock({
        ...clientGroupsSeed,
        projectGroups: [{ title: 'Commercial', projects: [2, 1, 3] }],
        nameGroups: [{ title: 'Developers', clients: [7] }],
        locale: 'en',
        isFirst: false,
      }),
    )
    const rows = [...container.querySelectorAll('.pc')].map((row) => [
      row.querySelector('.nm')?.textContent,
      row.querySelector('.c')?.textContent,
    ])
    expect(rows).toEqual([
      ['Taj', 'Pilibhit House'],
      ['Altimus Tower', 'Mumbai'],
    ])
    expect(container.querySelector('.clr .ct .cap')?.textContent).toBe('02')
    expect(container.querySelector('.bn li')?.textContent).toBe('Godrej Properties')
  })

  it('splits a city-less name at its last comma, as the reference does', () => {
    expect(projectLine({ name: 'Altimus', city: 'Mumbai' })).toEqual({
      name: 'Altimus',
      city: 'Mumbai',
    })
    expect(projectLine({ name: 'Taj, Hari Ganga Niwas', city: null })).toEqual({
      name: 'Taj',
      city: 'Hari Ganga Niwas',
    })
    expect(projectLine({ name: 'Bombay Gymkhana', city: null })).toEqual({
      name: 'Bombay Gymkhana',
      city: null,
    })
  })

  it('shows only names, cities, sectors and computed counts', async () => {
    const { container } = render(
      await ClientGroupsBlock({ ...clientGroupsSeed, locale: 'en', isFirst: false }),
    )
    const fromFields = JSON.stringify(clientGroupsSeed)
    for (const text of textNodes(container)) {
      expect(fromFields.includes(text) || /^\d\d$/.test(text), text).toBe(true)
    }
  })
})
