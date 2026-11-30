import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { ProjectDirectoryBlock } from './Component'
import { projectDirectorySeed } from './seed'

const { words, store } = vi.hoisted(() => {
  // UI Strings' projects words read as their own keys, but for the two with numbers in them.
  const templates: Record<string, string> = {
    count: '{count} of {total}',
    mapCity: 'Projects in {city}: {count}',
  }
  return {
    words: new Proxy({}, { get: (_, key) => templates[String(key)] ?? String(key) }) as Record<
      string,
      string
    >,
    store: { projects: [] as unknown[], sectors: [] as unknown[], divisions: [] as unknown[] },
  }
})

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => ({ projects: words }),
  getCollection: async (slug: 'projects' | 'sectors' | 'divisions') => store[slug],
}))

const commercial = { id: 1, name: 'Commercial Offices & IT Parks', slug: 'commercial' }
const residential = { id: 2, name: 'Residential', slug: 'residential' }
const airports = { id: 3, name: 'Airports & Ports', slug: 'airports' }
const facilities = { id: 31, name: 'Integrated Facility Management', slug: 'facilities' }
const advisory = { id: 32, name: 'Real Estate Advisory', slug: 'advisory' }
const mumbai = { lat: 19.076, lng: 72.8777 }

const PROJECTS = [
  {
    id: 1,
    name: 'Altimus',
    slug: 'altimus-mumbai',
    city: 'Mumbai',
    geo: mumbai,
    sector: commercial,
    divisions: [facilities],
  },
  {
    id: 2,
    name: 'Lodha Parkside',
    slug: 'lodha-parkside-mumbai',
    city: 'Mumbai',
    geo: mumbai,
    sector: residential,
    divisions: [facilities],
  },
  {
    id: 3,
    name: 'Brigade Tech Gardens',
    slug: 'brigade-tech-gardens-bengaluru',
    city: 'Bengaluru',
    geo: { lat: 12.9716, lng: 77.5946 },
    sector: commercial,
    divisions: [facilities],
    featured: true,
  },
  { id: 4, name: 'Edelweiss', slug: 'edelweiss', city: null, geo: {}, divisions: [advisory] },
]

afterEach(() => {
  cleanup()
  store.projects = []
  window.history.replaceState(null, '', '/')
})

const renderBlock = async (data: Record<string, unknown> = {}) => {
  store.sectors = [commercial, residential, airports]
  store.divisions = [facilities, advisory]
  return render(
    await ProjectDirectoryBlock({
      ...projectDirectorySeed,
      ...data,
      locale: 'en',
      isFirst: false,
    } as never),
  )
}

const shown = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('.pgi')]
    .filter((item) => !item.hidden)
    .map((item) => item.querySelector('h3')?.textContent)

describe('ProjectDirectory block', () => {
  beforeAll(() => {
    // jsdom has no ResizeObserver; the map only needs it to keep its labels apart on resize.
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })

  it('shows every project as a card linked to its page, featured ones first', async () => {
    store.projects = PROJECTS
    const { container } = await renderBlock()
    expect(shown(container)).toEqual([
      'Brigade Tech Gardens',
      'Altimus',
      'Lodha Parkside',
      'Edelweiss',
    ])
    expect(screen.getByRole('link', { name: 'Altimus' }).getAttribute('href')).toBe(
      '/projects/altimus-mumbai',
    )
    expect(container.querySelector('.pct')?.textContent).toBe(
      'Bengaluru · Commercial Offices & IT Parks',
    )
    expect(screen.getByRole('status').textContent).toBe('4 of 4')
  })

  it('offers only the sectors, cities and divisions its projects have', async () => {
    store.projects = PROJECTS
    const { container } = await renderBlock()
    const options = (filter: string) =>
      [...container.querySelectorAll(`#projects-directory-${filter}-list [role="option"]`)].map(
        (option) => option.textContent,
      )
    expect(options('sector')).toEqual([
      'allSectors',
      'Commercial Offices & IT Parks',
      'Residential',
    ])
    expect(options('city')).toEqual(['allCities', 'Bengaluru', 'Mumbai'])
    expect(options('division')).toEqual([
      'allDivisions',
      'Integrated Facility Management',
      'Real Estate Advisory',
    ])
  })

  it('keeps the map, the filters and the address in step', async () => {
    store.projects = PROJECTS
    const { container } = await renderBlock()
    const mumbaiOnMap = screen.getByRole('button', { name: 'Projects in Mumbai: 2' })
    expect(mumbaiOnMap.getAttribute('aria-pressed')).toBe('false')

    // A city on the map filters the list, shows in the city filter and goes in the address.
    fireEvent.click(mumbaiOnMap)
    expect(shown(container)).toEqual(['Altimus', 'Lodha Parkside'])
    expect(window.location.search).toBe('?city=mumbai')
    expect(mumbaiOnMap.getAttribute('aria-pressed')).toBe('true')
    expect(container.querySelector('#projects-directory-city-value')?.textContent).toBe('Mumbai')
    expect(container.querySelector('.pmap')?.classList.contains('pick')).toBe(true)
    expect(container.querySelectorAll('.pgr.desk b.o')).toHaveLength(1)

    // The city filter moves the map's choice.
    fireEvent.click(screen.getByRole('option', { name: 'Bengaluru' }))
    expect(shown(container)).toEqual(['Brigade Tech Gardens'])
    expect(mumbaiOnMap.getAttribute('aria-pressed')).toBe('false')
    expect(
      screen.getByRole('button', { name: 'Projects in Bengaluru: 1' }).getAttribute('aria-pressed'),
    ).toBe('true')

    // The filters add up; nothing matching says so; clearing brings every project back.
    fireEvent.click(screen.getByRole('option', { name: 'Real Estate Advisory' }))
    expect(window.location.search).toBe('?city=bengaluru&division=advisory')
    expect(shown(container)).toEqual([])
    expect(screen.getByRole('status').textContent).toBe('noMatch')
    fireEvent.click(screen.getByRole('button', { name: 'clear' }))
    expect(shown(container)).toHaveLength(4)
    expect(window.location.search).toBe('')
    expect(container.querySelector('.pmap')?.classList.contains('pick')).toBe(false)
  })

  it('takes its filters from the address, dropping what it doesn’t know and keeping the rest', async () => {
    window.history.replaceState(null, '', '/projects?sector=commercial&city=atlantis&still')
    store.projects = PROJECTS
    const { container } = await renderBlock()
    expect(shown(container)).toEqual(['Brigade Tech Gardens', 'Altimus'])
    fireEvent.click(screen.getByRole('option', { name: 'allSectors' }))
    expect(shown(container)).toHaveLength(4)
    expect(window.location.search).toBe('?still=')
  })

  it('hides the map and a filter when the block turns them off', async () => {
    store.projects = PROJECTS
    const { container } = await renderBlock({
      showMap: false,
      filters: { sector: true, city: false, division: true },
    })
    expect(container.querySelector('.pmap')).toBeNull()
    expect(container.querySelector('#projects-directory-city-list')).toBeNull()
    expect(container.querySelector('#projects-directory-sector-list')).not.toBeNull()
  })

  it('shows its line when there are no projects, and nothing without one', async () => {
    const { container } = await renderBlock()
    expect(container.querySelector('.pdir')).toBeNull()
    expect(container.textContent).toContain(projectDirectorySeed.emptyText)
    cleanup()
    const empty = await renderBlock({ emptyText: '' })
    expect(empty.container.innerHTML).toBe('')
  })
})
