import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { OutputModelBlock } from './Component'
import { outputModelSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('OutputModel block', () => {
  it('joins fee, SLAs and the scorecard', async () => {
    const { container } = render(
      await OutputModelBlock({ ...outputModelSeed, locale: 'en', isFirst: false }),
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('ACCOUNTABILITY, BUILT IN.')
    const om = container.querySelector('.om')!
    expect(om.getAttribute('aria-label')).toBe('The output model')
    expect(om.textContent).toContain('Agreed SLAs and KPIs')
    expectOnlyFieldText(container, outputModelSeed, ['01', '02'])
  })
})
