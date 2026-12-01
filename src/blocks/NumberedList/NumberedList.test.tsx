import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { NumberedListBlock } from './Component'
import { numberedListLargeSeed, numberedListSeed } from './seed'

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getCollection: async (slug: string) =>
    slug === 'sectors' ? [{ name: 'City Residences' }, { name: 'Second Homes' }] : [],
}))

afterEach(cleanup)

const indexes = ['01', '02', '03']

describe('NumberedList block', () => {
  it('lists the values in two columns of two, the link after', async () => {
    const { container } = render(
      await NumberedListBlock({ ...numberedListSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).style.maxWidth).toBe('calc(668 * var(--k))')
    const list = container.querySelector<HTMLElement>('ul.nl')!
    expect(list.style.getPropertyValue('--c')).toBe('2')
    expect(list.style.getPropertyValue('--r')).toBe('2')
    expect(list.style.marginTop).toBe('calc(72 * var(--k))')
    expect(list.querySelectorAll('li')).toHaveLength(3)
    expect(list.nextElementSibling?.getAttribute('href')).toBe('/careers')
    expectOnlyFieldText(container, numberedListSeed, indexes)
  })

  it('sets the portfolio’s kinds of address large, 48 frame px under its label', async () => {
    const { container } = render(
      await NumberedListBlock({ ...numberedListLargeSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('h2')).toBeNull()
    const list = container.querySelector<HTMLElement>('ul.nl')!
    expect(list.style.marginTop).toBe('calc(48 * var(--k))')
    expect(list.querySelector('.t40')).not.toBeNull()
  })

  it('reads Sectors when asked to', async () => {
    const { container } = render(
      await NumberedListBlock({
        ...numberedListSeed,
        source: 'sectors',
        locale: 'en',
        isFirst: false,
      }),
    )
    expect(container.querySelectorAll('ul.nl li')).toHaveLength(2)
    expect(container.textContent).toContain('City Residences')
  })
})
