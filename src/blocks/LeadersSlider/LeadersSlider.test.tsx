import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LEADERS } from '@/seed/company'

import { expectOnlyFieldText } from '../test-utils'
import { LeadersSliderBlock } from './Component'
import { leadersSliderSeed } from './seed'

const PEOPLE_STRINGS = {
  portraitToCome: 'Portrait to come',
  previous: 'Previous leaders',
  next: 'Next leaders',
  range: '{from} to {to} of {total}',
  slider: 'Leadership team, scroll sideways',
}

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getCollection: async () => (await import('@/seed/company')).LEADERS,
  getGlobal: async () => ({
    people: {
      portraitToCome: 'Portrait to come',
      previous: 'Previous leaders',
      next: 'Next leaders',
      range: '{from} to {to} of {total}',
      slider: 'Leadership team, scroll sideways',
    },
  }),
}))

afterEach(cleanup)

describe('LeadersSlider block', () => {
  it('slides the eleven people, each with the portrait placeholder until photos come, labelled from UI Strings', async () => {
    const { container } = render(
      await LeadersSliderBlock({ ...leadersSliderSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(11)
    expect(screen.getAllByText('Portrait to come')).toHaveLength(11)
    expect(screen.getByRole('region', { name: PEOPLE_STRINGS.slider }).tabIndex).toBe(0)
    expect(screen.getByRole('button', { name: 'Previous leaders' })).toHaveProperty(
      'disabled',
      true,
    )
    expect(container.querySelector('.ctl .cap')?.textContent).toBe('01 to 05 of 11')
    expect(container.querySelector('.lsl')?.hasAttribute('data-snap-ignore')).toBe(true)
    expectOnlyFieldText(container, [leadersSliderSeed, LEADERS, PEOPLE_STRINGS], ['01 to 05 of 11'])
  })
})
