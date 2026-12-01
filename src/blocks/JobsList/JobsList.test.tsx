import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { JobsListBlock } from './Component'
import { jobsListSeed } from './seed'

const { careers, jobs } = vi.hoisted(() => ({
  // UI Strings' careers words: each reads as its own key here.
  careers: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
  jobs: { list: [] as unknown[] },
}))

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => ({ careers }),
  getCollection: async () => jobs.list,
}))

const facilities = { id: 1, name: 'Integrated Facility Management' }
const food = { id: 4, name: 'FFS Food Services' }
const JOBS = [
  {
    id: 10,
    title: 'Facility Manager',
    slug: 'facility-manager',
    division: facilities,
    city: 'Mumbai',
    type: 'full-time',
  },
  {
    id: 11,
    title: 'Catering Supervisor',
    slug: 'catering-supervisor',
    division: food,
    city: 'Bengaluru',
    type: 'contract',
  },
]

afterEach(() => {
  cleanup()
  jobs.list = []
})

const renderBlock = async () =>
  render(await JobsListBlock({ ...jobsListSeed, locale: 'en', isFirst: false }))

describe('JobsList block', () => {
  it('lists each open role, linked to its page, with its division, city and type', async () => {
    jobs.list = JOBS
    const { container } = await renderBlock()
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    const rows = container.querySelectorAll('.jr')
    expect(rows).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Facility Manager' }).getAttribute('href')).toBe(
      '/careers/facility-manager',
    )
    expect(rows[0]!.querySelector('p')?.textContent).toBe(
      'Integrated Facility Management · Mumbai · fullTime',
    )
  })

  it('filters by division, city and type, and says when nothing matches', async () => {
    jobs.list = JOBS
    const { container } = await renderBlock()
    const visible = () =>
      [...container.querySelectorAll<HTMLElement>('.jr')].filter((row) => !row.hidden).length
    fireEvent.click(screen.getByRole('option', { name: 'FFS Food Services' }))
    expect(visible()).toBe(1)
    fireEvent.click(screen.getByRole('option', { name: 'Mumbai' }))
    expect(visible()).toBe(0)
    expect(screen.getByRole('status').textContent).toBe('noMatch')
  })

  it('shows its line when no role is open', async () => {
    const { container } = await renderBlock()
    expect(container.querySelector('.jr')).toBeNull()
    expect(container.textContent).toContain(jobsListSeed.emptyText)
  })
})
