import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { HeroMosaicBlock } from './Component'
import { heroMosaicSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('HeroMosaic block', () => {
  it('lays out 28 squares around the headline box, four of them solid', async () => {
    const { container } = render(
      await HeroMosaicBlock({ ...heroMosaicSeed, locale: 'en', isFirst: true }),
    )
    const squares = container.querySelectorAll('.pm > :not(.hl)')
    expect(squares).toHaveLength(28)
    expect(container.querySelectorAll('.pm > .so-o, .pm > .so-n, .pm > .so-i')).toHaveLength(4)
    // Phones keep the first 16.
    expect(container.querySelectorAll('.pm > .dsk')).toHaveLength(12)
    expect(container.querySelector('.pm')?.hasAttribute('data-fx')).toBe(true)
  })

  it('sets the headline as the page’s h1 with its button', async () => {
    render(await HeroMosaicBlock({ ...heroMosaicSeed, locale: 'en', isFirst: true }))
    const h1 = screen.getByRole('heading', { level: 1 })
    // Its full stop set apart, so it can carry the page's one orange mark (ADR-0029).
    expect(h1.innerHTML).toBe('FURTHER<br>TOGETHER<span class="punct" data-end="">.</span>')
    expect(screen.getByRole('link', { name: /Explore Our Services/ }).className).toBe('btn light')
  })

  it('shows only text from its fields', async () => {
    const { container } = render(
      await HeroMosaicBlock({ ...heroMosaicSeed, locale: 'en', isFirst: true }),
    )
    expectOnlyFieldText(container, heroMosaicSeed)
  })
})
