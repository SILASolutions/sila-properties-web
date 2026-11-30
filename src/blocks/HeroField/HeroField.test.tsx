import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { HeroFieldBlock } from './Component'
import { heroFieldSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))
// The canvas field animates in the browser only.
vi.mock('@/motion/Field', () => ({ Field: () => <canvas className="field" /> }))

afterEach(cleanup)

const renderHero = async (seed = heroFieldSeed, isFirst = true) =>
  render(await HeroFieldBlock({ ...seed, locale: 'en', isFirst }))

describe('HeroField block', () => {
  it('leads the page with an h1 in lines, over the field on ink', async () => {
    const { container } = await renderHero()
    const h1 = screen.getByRole('heading', { level: 1 })
    expect([...h1.querySelectorAll('.line > span')].map((s) => s.textContent)).toEqual([
      'SHAPED',
      'BY PLACE',
    ])
    expect(h1.className).toContain('t44m')
    const section = container.querySelector('section')!
    expect(section.className).toContain('hero')
    expect(section.className).toContain('dark')
    expect(container.querySelector('canvas.field')).not.toBeNull()
  })

  it('shows only text from its fields', async () => {
    const { container } = await renderHero()
    expectOnlyFieldText(container, heroFieldSeed)
  })
})
