import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { StatementBlock } from './Component'
import { statementSeed } from './seed'

vi.mock('@/lib/cms', () => ({ getStatValues: async () => ({}) }))

afterEach(cleanup)

describe('Statement block', () => {
  it('centres the title in its lines with a photo window in each, then the sub-label and button', async () => {
    const { container } = render(
      await StatementBlock({ ...statementSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('stm')
    const h2 = container.querySelector('h2.t88')!
    expect(h2.querySelectorAll('br')).toHaveLength(2)
    expect(h2.querySelectorAll('.stm-w img')).toHaveLength(3)
    // The windows are decorative: the heading reads as its words alone.
    expect([...h2.querySelectorAll('img')].every((img) => img.getAttribute('alt') === '')).toBe(
      true,
    )
    expect(container.querySelector('.gl')).not.toBeNull()
    expect(container.querySelector('a.btn')?.getAttribute('href')).toBe('/about')
    expectOnlyFieldText(container, statementSeed)
  })
})
