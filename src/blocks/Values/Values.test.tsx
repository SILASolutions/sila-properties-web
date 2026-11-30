import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { ValuesBlock } from './Component'
import { valuesSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('Values block', () => {
  it('sets each value with its diagram under the split heading', async () => {
    const { container } = render(await ValuesBlock({ ...valuesSeed, locale: 'en', isFirst: false }))
    expect(container.querySelector('section')?.className).toContain('split')
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Proactiveness',
      'Honesty',
      'Relationships',
    ])
    const glyphs = container.querySelectorAll('.vals .it svg.vg')
    expect(glyphs).toHaveLength(3)
    // Decorative: the title beside each says what it means.
    expect([...glyphs].every((g) => g.getAttribute('aria-hidden') === 'true')).toBe(true)
    // The accent is orange via the stylesheet, never a literal colour.
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,6}/i)
    expectOnlyFieldText(container, valuesSeed)
  })
})
