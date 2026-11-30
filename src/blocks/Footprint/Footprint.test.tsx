import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { FootprintBlock } from './Component'
import { footprintSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('Footprint block', () => {
  it('lays the figures under rules, counting up, with the wide heading', async () => {
    const { container } = render(
      await FootprintBlock({ ...footprintSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(footprintSeed.header!.title)
    const figures = [...container.querySelectorAll('.glgrid .gs')]
    expect(figures).toHaveLength(7)
    expect(figures[0]?.querySelector('.f64')?.textContent).toBe('450M+')
    expect(figures[1]?.querySelector('.b14')?.textContent).toBe('Cities')
    expect(figures.at(-1)?.querySelector('.b14')?.textContent).toBe('Years of Operation')
    expect(container.querySelectorAll('.glgrid [data-cu]')).toHaveLength(7)
    expectOnlyFieldText(container, footprintSeed)
  })
})
