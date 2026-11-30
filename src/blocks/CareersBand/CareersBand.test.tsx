import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { CareersBandBlock } from './Component'
import { careersBandSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('CareersBand block', () => {
  it('sets the split heading on ink with a light button to Careers', async () => {
    const { container } = render(
      await CareersBandBlock({ ...careersBandSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('careers')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('GROW WITH SILA.')
    expect(screen.getByRole('link', { name: /Join Our Team/ }).getAttribute('href')).toBe(
      '/careers',
    )
    expectOnlyFieldText(container, careersBandSeed)
  })
})
