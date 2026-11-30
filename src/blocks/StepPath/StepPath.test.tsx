import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { StepPathBlock } from './Component'
import { stepPathSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('StepPath block', () => {
  it('numbers the steps from the label template and highlights the third', async () => {
    const { container } = render(
      await StepPathBlock({ ...stepPathSeed, locale: 'en', isFirst: false }),
    )
    const steps = [...container.querySelectorAll('.path .st')]
    expect(steps).toHaveLength(5)
    expect(steps[0]?.querySelector('.cap')?.textContent).toBe('Step 01')
    expect(steps[2]?.classList.contains('o')).toBe(true)
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    expectOnlyFieldText(container, stepPathSeed, [
      'Step 01',
      'Step 02',
      'Step 03',
      'Step 04',
      'Step 05',
    ])
  })
})
