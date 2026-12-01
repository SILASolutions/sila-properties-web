import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { FigureGridBlock } from './Component'
import { figureGridSeed, figureMetersSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))
vi.mock('@/motion/Field', () => ({ Field: () => <canvas className="field" /> }))

afterEach(cleanup)

const renderGrid = async (seed = figureGridSeed) =>
  render(await FigureGridBlock({ ...seed, locale: 'en', isFirst: false }))

describe('FigureGrid block', () => {
  it('sets the Group’s four figures in four columns, smaller on phones', async () => {
    const { container } = await renderGrid()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'WHERE EVERY BUSINESS POWERS THE NEXT.',
    )
    const grid = container.querySelector<HTMLElement>('.figs')!
    expect(grid.style.getPropertyValue('--c')).toBe('4')
    const values = [...grid.querySelectorAll('.fg > p:first-child')]
    expect(values).toHaveLength(4)
    expect(values[0]?.className).toBe('f96 mf40')
    expect(container.querySelector('canvas.field')).toBeNull()
    expectOnlyFieldText(container, figureGridSeed)
  })

  it('draws figures over the pattern field, with no meters unless asked', async () => {
    const { container } = await renderGrid(figureMetersSeed)
    expect(container.querySelector('section')?.className).toContain('fband')
    expect(container.querySelector('canvas.field')).not.toBeNull()
    const first = container.querySelector('.fg')!
    expect(first.querySelector('p')?.className).toBe('f104')
    expect(container.querySelectorAll('.fg')).toHaveLength(3)
    expect(container.querySelectorAll('.mtr')).toHaveLength(0)
  })
})
