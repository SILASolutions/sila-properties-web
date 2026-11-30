import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { HeroFieldBlock } from './Component'
import { heroDivisionSeed, heroFieldSeed } from './seed'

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
      'ONE PARTNER FOR THE',
      'LIFE OF EVERY ASSET.',
    ])
    expect(h1.className).toContain('t44m')
    const section = container.querySelector('section')!
    expect(section.className).toContain('hero')
    expect(section.className).toContain('dark')
    expect(container.querySelector('canvas.field')).not.toBeNull()
  })

  it('draws a division’s logo as the headline, its title kept as the heading’s words', async () => {
    const { container } = await renderHero(heroDivisionSeed)
    const h1 = screen.getByRole('heading', { level: 1, name: 'SILA FM' })
    // The logo is drawn, not typed (ADR-0028); its name is the heading's hidden words.
    const logo = h1.querySelector('.line > span > svg.sbm')
    expect(logo?.getAttribute('aria-hidden')).toBe('true')
    expect(logo?.querySelector('use')?.getAttribute('href')).toBe('/brand/mark-ifm.svg#mark')
    expect(h1.querySelector('.visually-hidden')?.textContent).toBe('SILA FM')
    // No second, smaller logo above it.
    expect(container.querySelectorAll('svg.sbm')).toHaveLength(1)
  })

  it('shows only text from its fields', async () => {
    const { container } = await renderHero()
    expectOnlyFieldText(container, heroFieldSeed)
  })
})
