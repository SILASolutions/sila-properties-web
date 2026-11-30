import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LEADERS } from '@/seed/company'

import { expectOnlyFieldText } from '../test-utils'
import { uiStringValues } from '../ui-strings.fixture'
import { initialsOf, LeadersSliderBlock } from './Component'
import { leadersSliderSeed } from './seed'

const TEAM = LEADERS.filter((person) => person.group === 'Properties team')

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getCollection: async () =>
    (await import('@/seed/company')).LEADERS.filter((p) => p.group === 'Properties team'),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
}))

afterEach(cleanup)

describe('LeadersSlider block', () => {
  it('slides the team’s cards: a portrait or the initials, the name and the role', async () => {
    const { container } = render(
      await LeadersSliderBlock({ ...leadersSliderSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    // Cards out of view are inert (hidden from assistive technology), so count them in the page.
    expect(container.querySelectorAll('.tm-c h3')).toHaveLength(TEAM.length)
    const region = screen.getByRole('region', { name: /The Properties team/ })
    expect(region.tabIndex).toBe(0)
    expect(screen.getByRole('button', { name: 'Previous team member' })).toHaveProperty(
      'disabled',
      true,
    )
    expect(container.querySelector('.sl-count')?.textContent).toBe(
      `01 / ${String(TEAM.length).padStart(2, '0')}`,
    )
    const withoutPortrait = TEAM.filter((p) => !p.portrait)
    expect(container.querySelectorAll('.tm-i')).toHaveLength(withoutPortrait.length)
    const initials = withoutPortrait.map((p) => initialsOf(p.name))
    expectOnlyFieldText(
      container,
      [leadersSliderSeed, LEADERS],
      [...uiStringValues('people'), ...initials, `01 / ${String(TEAM.length).padStart(2, '0')}`],
    )
  }, 30_000)

  it('takes initials from a name, leaving out a title', () => {
    expect(initialsOf('Hiren Wala')).toBe('HW')
    expect(initialsOf('Dr Shantanu Paul')).toBe('SP')
    expect(initialsOf('Tanya Breja Dias')).toBe('TB')
  })
})
