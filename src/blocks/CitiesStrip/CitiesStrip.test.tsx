import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { CitiesStripBlock } from './Component'
import { citiesStripSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('CitiesStrip block', () => {
  it('lists the cities, each square popping in 80ms after the last', async () => {
    const { container } = render(
      await CitiesStripBlock({ ...citiesStripSeed, locale: 'en', isFirst: false }),
    )
    const list = screen.getByRole('list', { name: 'Deployment teams' })
    expect(list.hasAttribute('data-fx')).toBe(true)
    const cities = [...list.querySelectorAll<HTMLElement>('li')]
    expect(cities).toHaveLength(8)
    expect(cities[1]?.style.getPropertyValue('--d')).toBe('80ms')
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    expectOnlyFieldText(container, citiesStripSeed)
  })
})
