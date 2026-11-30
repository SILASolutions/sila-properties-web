import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { ItemGridBlock } from './Component'
import { itemGridPhotosSeed, itemGridSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('ItemGrid block', () => {
  it('sets five items under a caption, straight in the grid', async () => {
    const { container } = render(
      await ItemGridBlock({ ...itemGridSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('p.cap.m.full')?.textContent).toBe(
      'What keeps quality up and costs down',
    )
    const grid = container.querySelector<HTMLElement>('.items')!
    expect(grid.className).toContain('c5')
    expect(grid.style.getPropertyValue('--mt')).toBe('24')
    expect([...grid.children].every((el) => el.classList.contains('it'))).toBe(true)
    // Each item is numbered, as the reference numbers them (hidden from screen readers).
    const numbers = [...grid.querySelectorAll('.it .n')]
    expect(numbers.map((n) => n.textContent)).toEqual(['01', '02', '03', '04', '05'])
    expect(numbers.every((n) => n.getAttribute('aria-hidden') === 'true')).toBe(true)
    expectOnlyFieldText(container, itemGridSeed, ['01', '02', '03', '04', '05'])
  })

  it('keeps an empty frame above a photo item whose photo is still to come', async () => {
    const items = (itemGridPhotosSeed.items ?? []).map((item) => ({ ...item, image: null }))
    const { container } = render(
      await ItemGridBlock({ ...itemGridPhotosSeed, items, locale: 'en', isFirst: false }),
    )
    expect(container.querySelectorAll('.items > .ei figure.ph:not(.has-img)')).toHaveLength(3)
  })

  it('puts photos above the items under a split heading', async () => {
    const { container } = render(
      await ItemGridBlock({ ...itemGridPhotosSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('h30')
    expect(container.querySelectorAll('.items > .ei')).toHaveLength(3)
    expect(container.querySelector('.ei figure.ph img')?.getAttribute('alt')).toBe(
      'A SILA Champions sports day',
    )
  })
})
