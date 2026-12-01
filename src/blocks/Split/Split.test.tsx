import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resolveStatTokens } from '@/lib/stat-tokens'

import { expectOnlyFieldText } from '../test-utils'
import { SplitBlock } from './Component'
import { splitSeed, splitStripSeed } from './seed'

const STATS = { 'sqft-words': '450 million' }
vi.mock('@/lib/cms', () => ({ getStatValues: async () => STATS }))

afterEach(cleanup)

const renderSplit = async (seed = splitSeed, isFirst = false) =>
  render(await SplitBlock({ ...seed, locale: 'en', isFirst }))

describe('Split block', () => {
  it('puts the title on the left and the copy on the right, as the reference', async () => {
    const { container } = await renderSplit()
    const section = container.querySelector('section')!
    expect(section.classList.contains('split')).toBe(true)
    // Its lines, each on its own (a <br> between).
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      splitSeed.header!.title!.replaceAll('\n', ''),
    )
    const copy = container.querySelectorAll('.r > *')
    expect(copy[0]?.className).toContain('b24')
    // Three paragraphs become the reference's `.paras`.
    expect(container.querySelectorAll('.r .paras p')).toHaveLength(3)
    expect(container.querySelectorAll('.pics figure')).toHaveLength(2)
  })

  it('leads the page with an h1 when it comes first', async () => {
    await renderSplit(splitSeed, true)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      splitSeed.header!.title!.replaceAll('\n', ''),
    )
  })

  it('swaps figures in sentences for live stats', async () => {
    const lede = 'A Group that manages over {{stat:sqft-words}} sq. ft. of real estate.'
    const { container } = await renderSplit({
      ...splitSeed,
      header: { ...splitSeed.header!, lede },
    })
    expect(container.textContent).toContain('over 450 million sq. ft.')
    expect(container.textContent).not.toContain('{{stat:')
  })

  it('reveals the title and each piece of copy in turn', async () => {
    const { container } = await renderSplit()
    const delays = [...container.querySelectorAll<HTMLElement>('.r > .rv')].map((el) =>
      el.style.getPropertyValue('--rd'),
    )
    expect(delays).toEqual(['0ms', '80ms'])
    expect(container.querySelector('h2')?.classList.contains('rv')).toBe(true)
  })

  it('renders the link and the photo strip of the home variant', async () => {
    const { container } = await renderSplit(splitStripSeed)
    expect(container.querySelector('.r a.al')?.getAttribute('href')).toBe('/about')
    expect(container.querySelectorAll('.strip > figure')).toHaveLength(6)
  })

  it('shows only text from its fields', async () => {
    const { container } = await renderSplit()
    expectOnlyFieldText(container, splitSeed, [], (text) => resolveStatTokens(text, STATS))
  })
})
