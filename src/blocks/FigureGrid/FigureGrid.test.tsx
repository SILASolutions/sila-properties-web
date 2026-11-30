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
  it('sets FFS’s seven figures in four columns, smaller on phones', async () => {
    const { container } = await renderGrid()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('FFS IN NUMBERS.')
    const grid = container.querySelector<HTMLElement>('.figs')!
    expect(grid.style.getPropertyValue('--c')).toBe('4')
    const values = [...grid.querySelectorAll('.fg > p:first-child')]
    expect(values).toHaveLength(7)
    expect(values[0]?.className).toBe('f96 mf40')
    expect(container.querySelector('canvas.field')).toBeNull()
    expectOnlyFieldText(container, figureGridSeed)
  })

  it('draws the results with meters over the field; the range neither counts up nor fills twice', async () => {
    const { container } = await renderGrid(figureMetersSeed)
    expect(container.querySelector('section')?.className).toContain('fband')
    expect(container.querySelector('canvas.field')).not.toBeNull()
    const first = container.querySelector('.fg')!
    expect(first.querySelector('p')?.className).toBe('f104 f92')
    expect(first.querySelector('p')?.hasAttribute('data-cu')).toBe(false)
    expect(container.querySelectorAll('.mtr')).toHaveLength(3)
    expect(container.querySelectorAll('.mtr i.o')).toHaveLength(1)
  })
})
