import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { StatGroupsBlock } from './Component'
import { statGroupsSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('StatGroups block', () => {
  it('groups the figures under h3s, below the label as h2', async () => {
    const { container } = render(
      await StatGroupsBlock({ ...statGroupsSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('At a glance')
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'SILA Properties',
      'SILA Group',
    ])
    expect(container.querySelectorAll('.ng .ni')).toHaveLength(7)
    expect(container.querySelector('.ni .nf')?.textContent).toBe('₹3,000 Cr')
    expectOnlyFieldText(container, statGroupsSeed)
  })
})
