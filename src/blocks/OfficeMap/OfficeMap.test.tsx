import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { OfficeMapBlock } from './Component'
import { officeMapSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
}))

afterEach(cleanup)

describe('OfficeMap block', () => {
  it('sets the office and its pin, with no map from Google until asked', async () => {
    const { container } = render(
      await OfficeMapBlock({ ...officeMapSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('address')?.textContent).toBe(officeMapSeed.address)
    expect(container.querySelector('a.btn')?.getAttribute('href')).toBe(officeMapSeed.mapsUrl)
    expect(container.querySelector('.ofm-p .cap')?.textContent).toBe('SILA Properties, Worli')
    expect(container.querySelector('iframe')).toBeNull()
    expectOnlyFieldText(container, officeMapSeed)
  }, 30_000)

  it('loads the map only when the visitor asks for it', async () => {
    const embedUrl = 'https://www.google.com/maps/embed?pb=example'
    const { container } = render(
      await OfficeMapBlock({ ...officeMapSeed, embedUrl, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('iframe')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Show the map' }))
    const frame = container.querySelector('iframe')!
    expect(frame.getAttribute('src')).toBe(embedUrl)
    expect(frame.getAttribute('title')).toBe('Map: SILA Properties, Worli')
  }, 30_000)
})
