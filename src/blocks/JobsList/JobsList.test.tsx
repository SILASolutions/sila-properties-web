import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { JobsListBlock } from './Component'
import { jobsListSeed } from './seed'

const { careers, jobs } = vi.hoisted(() => ({
  // Module Strings' careers words: each reads as its own key here.
  careers: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
  jobs: { list: [] as unknown[] },
}))

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => ({ careers }),
  getCollection: async () => jobs.list,
}))

const JOBS = [
  {
    id: 10,
    title: 'Project manager',
    slug: 'project-manager',
    team: 'Projects',
    city: 'Mumbai',
    type: 'full-time',
  },
  {
    id: 11,
    title: 'Sales lead',
    slug: 'sales-lead',
    team: 'Sales',
    city: 'Pune',
    type: 'contract',
  },
]

afterEach(() => {
  cleanup()
  jobs.list = []
})

const renderBlock = async (fields: Partial<typeof jobsListSeed> = {}) =>
  render(await JobsListBlock({ ...jobsListSeed, ...fields, locale: 'en', isFirst: false }))

describe('JobsList block', () => {
  it('draws a row per open role: its title, team, city and type, and Apply', async () => {
    jobs.list = JOBS
    const { container } = await renderBlock()
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    const rows = container.querySelectorAll('.jr')
    expect(rows).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Project manager' }).getAttribute('href')).toBe(
      '/careers/project-manager',
    )
    expect(rows[0]!.querySelector('.jr-t')?.textContent).toBe('Projects')
    const meta = [...rows[0]!.querySelectorAll('.jr-m > span')].map((span) => span.textContent)
    expect(meta).toEqual(['Mumbai', 'fullTime'])
    // Apply goes to the role's form, and names the role it's for.
    const apply = rows[0]!.querySelector<HTMLAnchorElement>('a.btn')!
    expect(apply.getAttribute('href')).toBe('/careers/project-manager#apply')
    expect(apply.textContent).toBe('apply')
    const title = rows[0]!.querySelector('h3')!
    expect(apply.getAttribute('aria-describedby')).toBe(title.id)
  })

  it('shows no filters unless the block asks for them, as the design draws the list', async () => {
    jobs.list = JOBS
    const { container } = await renderBlock()
    expect(container.querySelector('.jf')).toBeNull()
  })

  it('filters by team, city and type when asked, and says when nothing matches', async () => {
    jobs.list = JOBS
    const { container } = await renderBlock({ filters: true })
    const visible = () =>
      [...container.querySelectorAll<HTMLElement>('.jr')].filter((row) => !row.hidden).length
    fireEvent.click(screen.getByRole('option', { name: 'Sales' }))
    expect(visible()).toBe(1)
    fireEvent.click(screen.getByRole('option', { name: 'Mumbai' }))
    expect(visible()).toBe(0)
    expect(screen.getByRole('status').textContent).toBe('noMatch')
  })

  it('shows the panel and the line under the list when no role is open', async () => {
    const { container } = await renderBlock()
    expect(container.querySelector('.jr')).toBeNull()
    expect(container.querySelector('.jl-e')?.textContent).toContain(jobsListSeed.emptyText)
    expect(container.querySelector('.jl-m')?.textContent).toContain(jobsListSeed.moreText)
    expectOnlyFieldText(container, [
      jobsListSeed.header?.title,
      jobsListSeed.header?.sub,
      jobsListSeed.emptyText,
      jobsListSeed.emptyCta?.label,
      jobsListSeed.moreText,
      jobsListSeed.moreCta?.label,
    ])
  })
})
