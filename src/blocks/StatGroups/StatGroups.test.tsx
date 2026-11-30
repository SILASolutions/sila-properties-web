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
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('SILA in numbers')
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Scale',
      'People',
      'Trust',
      'Expertise',
    ])
    expect(container.querySelectorAll('.ng .ni')).toHaveLength(11)
    expect(container.querySelector('.ni .nf')?.textContent).toBe('450M+')
    expectOnlyFieldText(container, statGroupsSeed)
  })
})
