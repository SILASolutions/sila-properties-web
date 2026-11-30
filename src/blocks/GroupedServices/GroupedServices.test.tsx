import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { GroupedServicesBlock } from './Component'
import { groupedServicesSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

const renderBlock = async () =>
  render(await GroupedServicesBlock({ ...groupedServicesSeed, locale: 'en', isFirst: false }))

describe('GroupedServices block', () => {
  it('counts the services from the lists, as the reference writes them', async () => {
    const { container } = await renderBlock()
    expect(container.querySelector('.sx .cmp .t32')?.textContent).toBe('12 services, three groups.')
    expect([...container.querySelectorAll('.grp .gh p.cap')].map((p) => p.textContent)).toEqual([
      '6 services',
      '3 services',
      '3 services',
    ])
  })

  it('numbers the groups and titles them as h3 under the h2', async () => {
    const { container } = await renderBlock()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('OUR SERVICES.')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
    expect([...container.querySelectorAll('.grp .gh .ix')].map((s) => s.textContent)).toEqual([
      '01',
      '02',
      '03',
    ])
    expect(container.querySelector<HTMLElement>('.grp .nl')?.style.getPropertyValue('--c')).toBe(
      '2',
    )
  })

  it('shows only text from its fields and the computed counts', async () => {
    const { container } = await renderBlock()
    expectOnlyFieldText(container, groupedServicesSeed, [
      '12 services, three groups.',
      'Soft · 6',
      'Technical · 3',
      'Industrial · 3',
      '6 services',
      '3 services',
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '6',
      '3',
    ])
  })
})
