import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DIVISIONS } from '@/seed/divisions'

import { expectOnlyFieldText } from '../test-utils'
import { ServiceRowsBlock } from './Component'
import { serviceRowsSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getCollection: async () => (await import('@/seed/divisions')).DIVISIONS,
}))

afterEach(cleanup)

describe('ServiceRows block', () => {
  it('rules a linked row per division, with Advisory’s extra lines', async () => {
    const { container } = render(
      await ServiceRowsBlock({ ...serviceRowsSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    const rows = [...container.querySelectorAll<HTMLAnchorElement>('.svc a.srow.rv.rl')]
    expect(rows).toHaveLength(4)
    expect(rows[0]?.getAttribute('href')).toBe('/services/facilities')
    expect(rows[1]?.querySelectorAll('.d p')).toHaveLength(3)
    expectOnlyFieldText(container, [serviceRowsSeed, DIVISIONS])
  })
})
