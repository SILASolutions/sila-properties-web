import { cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { MotionProvider } from './MotionProvider'
import type { MotionSettings } from './tier'
import { TileMosaic } from './TileMosaic'

const mosaic = (disabled: NonNullable<MotionSettings['disabled']>) =>
  render(
    <MotionProvider settings={{ disabled }}>
      <TileMosaic src="/photo.jpg" label="A site at work" />
    </MotionProvider>,
  )

const figure = (container: HTMLElement) => container.querySelector('figure')!

describe('TileMosaic and the Site Settings switch', () => {
  beforeAll(() => {
    // jsdom has no ResizeObserver; the mosaic only needs it to rebuild on resize.
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })
  beforeEach(() => document.documentElement.setAttribute('data-tier', 'full'))
  afterEach(() => {
    cleanup()
    document.documentElement.removeAttribute('data-tier')
    document.documentElement.removeAttribute('data-motion-ready')
  })

  it('shows the photo with no motion when tile mosaics are switched off', async () => {
    const { container } = mosaic(['tiles'])
    await waitFor(() => expect(figure(container).getAttribute('data-motion')).toBe('off'))
  })

  it('keeps its motion while the switch is on', async () => {
    const { container } = mosaic(['field'])
    await waitFor(() =>
      expect(document.documentElement.hasAttribute('data-motion-ready')).toBe(true),
    )
    expect(figure(container).hasAttribute('data-motion')).toBe(false)
  })
})
