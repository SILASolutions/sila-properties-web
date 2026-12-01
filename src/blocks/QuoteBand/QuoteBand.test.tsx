import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { UI_STRINGS } from '../ui-strings.fixture'
import { QuoteBandBlock } from './Component'
import { quoteBandSeed } from './seed'

vi.mock('@/lib/cms', async () => ({
  getStatValues: async () => ({}),
  getGlobal: async () => (await import('../ui-strings.fixture')).UI_STRINGS,
}))

afterEach(cleanup)

describe('QuoteBand block', () => {
  it('sets the quote in its marks, with the attribution, the line and a button', async () => {
    const { container } = render(
      await QuoteBandBlock({ ...quoteBandSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('qb-strip')
    expect(container.querySelector('blockquote p')?.textContent).toBe(`“${quoteBandSeed.quote}”`)
    expect(container.querySelector('figcaption')?.textContent).toBe(quoteBandSeed.attribution)
    expect(container.querySelector('h1, h2')).toBeNull()
    expectOnlyFieldText(container, quoteBandSeed, [`“${quoteBandSeed.quote}”`])
    expect(UI_STRINGS.general.quote).toBe('“{quote}”')
  })
})
