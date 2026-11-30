import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { FeatureFM360Block } from './Component'
import { featureFM360Seed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('FeatureFM360 block', () => {
  it('sets the giant title, the glyph and the link with Advisory preselected', async () => {
    const { container } = render(
      await FeatureFM360Block({ ...featureFM360Seed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.id).toBe('fm360')
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('t151')
    expect(container.querySelector('.r .dg svg.vg')).not.toBeNull()
    expect(container.querySelector('.r a.al')?.getAttribute('href')).toBe(
      '/contact?division=advisory',
    )
    expectOnlyFieldText(container, featureFM360Seed)
  })
})
