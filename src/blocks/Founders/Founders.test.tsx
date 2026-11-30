import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LEADERS } from '@/seed/company'

import { expectOnlyFieldText } from '../test-utils'
import { uiStringValues } from '../ui-strings.fixture'
import { FoundersBlock } from './Component'
import { foundersSeed } from './seed'

const FOUNDERS = LEADERS.filter((p) => p.group === 'Founders')

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getCollection: async () =>
    (await import('@/seed/company')).LEADERS.filter((p) => p.group === 'Founders'),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
}))

afterEach(cleanup)

describe('Founders block', () => {
  it('sets a card per founder: photo, name, role, line and Read bio, which opens the biography', async () => {
    const { container } = render(
      await FoundersBlock({ ...foundersSeed, locale: 'en', isFirst: false }),
    )
    const cards = container.querySelectorAll('.fdr-c')
    expect(cards).toHaveLength(FOUNDERS.length)
    expect(cards[0]?.querySelector('h3')?.textContent).toBe('Sahil Vora')
    expect(cards[0]?.querySelector('.t28')?.textContent).toBe(
      'Building a platform anchored in long-term value.',
    )
    const bio = container.querySelector<HTMLElement>('.fdr-b')!
    expect(bio.hidden).toBe(true)
    const toggle = screen.getAllByRole('button', { name: /Read bio, Sahil Vora/ })[0]!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(bio.hidden).toBe(false)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.textContent).toBe('Close bio')
    expectOnlyFieldText(container, [foundersSeed, LEADERS], uiStringValues('people'))
  }, 30_000)
})
