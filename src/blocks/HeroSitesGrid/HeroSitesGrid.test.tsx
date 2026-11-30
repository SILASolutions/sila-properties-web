import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { HeroSitesGridBlock } from './Component'
import { CITIES, heroSitesGridSeed } from './seed'
import { sitesGrid } from './sites-grid'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('sites grid maths (the reference’s, unchanged)', () => {
  it('lights at most 125 squares, with one orange square on Mumbai', () => {
    for (const mobile of [false, true]) {
      const { cols, rows, squares } = sitesGrid(CITIES, mobile)
      expect(squares).toHaveLength(cols * rows)
      const lit = squares.filter((s) => s.lit)
      expect(lit.length).toBeGreaterThan(60)
      expect(lit.length).toBeLessThanOrEqual(125)
      expect(lit.filter((s) => s.lit && s.accent)).toHaveLength(1)
    }
  })

  it('is deterministic', () => {
    expect(sitesGrid(CITIES, false)).toEqual(sitesGrid(CITIES, false))
  })
})

describe('HeroSitesGrid block', () => {
  it('renders the title as the page’s h1, the buttons and the figures caption', async () => {
    const { container } = render(
      await HeroSitesGridBlock({ ...heroSitesGridSeed, locale: 'en', isFirst: true }),
    )
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.className).toContain('t151')
    expect(h1.textContent).toBe('FURTHERTOGETHER.')
    expect(container.querySelector('.ct')?.textContent).toBe(
      '650+ Cities · 450M+ Sq. Ft. Under Management',
    )
    expect([...container.querySelectorAll('.btns a')].map((a) => a.className)).toEqual([
      'btn light',
      'btn ghost',
    ])
    // Desktop and phone grids; the grid is decoration.
    expect(container.querySelectorAll('.sg[aria-hidden="true"]')).toHaveLength(2)
  })

  it('shows only text from its fields and Stats', async () => {
    const { container } = render(
      await HeroSitesGridBlock({ ...heroSitesGridSeed, locale: 'en', isFirst: true }),
    )
    expectOnlyFieldText(container, heroSitesGridSeed, [
      '650+ Cities · 450M+ Sq. Ft. Under Management',
    ])
  })
})
