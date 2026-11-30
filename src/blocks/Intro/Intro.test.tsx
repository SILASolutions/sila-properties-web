import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resolveStatTokens } from '@/lib/stat-tokens'

import { expectOnlyFieldText } from '../test-utils'
import { IntroBlock } from './Component'
import { introOptionsSeed, introSeed } from './seed'

const STATS = { 'deals-advised-words': '₹25,000 crore' }
vi.mock('@/lib/cms', () => ({ getStatValues: async () => STATS }))

afterEach(cleanup)

const renderIntro = async (seed = introSeed) =>
  render(await IntroBlock({ ...seed, locale: 'en', isFirst: false }))

describe('Intro block', () => {
  it('sets the lead and body in the reference’s intro grid', async () => {
    const { container } = await renderIntro()
    expect(container.querySelector('section')?.classList.contains('intro')).toBe(true)
    expect(container.querySelector('.lead.t48.lead48')?.textContent).toBe(introSeed.lead)
    expect(container.querySelector('.bd')?.textContent).toContain('over ₹25,000 crore')
  })

  it('shows years as plain figures that don’t count up', async () => {
    const { container } = await renderIntro()
    const values = [...container.querySelectorAll('.figs.w4 .f64')]
    expect(values.map((v) => v.textContent)).toEqual(['2014', '2018'])
    expect(values.every((v) => !v.hasAttribute('data-cu'))).toBe(true)
  })

  it('draws the two lease options', async () => {
    const { container } = await renderIntro(introOptionsSeed)
    expect(container.querySelectorAll('.opt > div')).toHaveLength(2)
    expect(container.querySelector('.opt .ic b.x')).not.toBeNull()
  })

  it('has no heading of its own and only text from its fields', async () => {
    const { container } = await renderIntro()
    expect(container.querySelector('h1, h2')).toBeNull()
    expectOnlyFieldText(container, introSeed, [], (text) => resolveStatTokens(text, STATS))
  })
})
