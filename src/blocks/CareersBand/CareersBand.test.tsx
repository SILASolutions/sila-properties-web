import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { CareersBandBlock } from './Component'
import { careersBandSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('CareersBand block', () => {
  it('sets the split heading on ink with a light button to the values', async () => {
    const { container } = render(
      await CareersBandBlock({ ...careersBandSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('careers')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('HOW WE WORK.')
    expect(screen.getByRole('link', { name: /Read about our values/ }).getAttribute('href')).toBe(
      '/about',
    )
    expectOnlyFieldText(container, careersBandSeed)
  })
})
