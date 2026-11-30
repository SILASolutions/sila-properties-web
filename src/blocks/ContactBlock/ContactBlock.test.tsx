import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { ContactBlockBlock } from './Component'
import { contactBlockSeed } from './seed'

// The forms' words (UI Strings): each reads as its own key here.
const { forms } = vi.hoisted(() => ({
  forms: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
}))
vi.mock('@/lib/page-paths', () => ({ pagePaths: async () => ({ en: '/privacy', hi: '/privacy' }) }))
vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async (slug: string) => (slug === 'ui-strings' ? { forms } : { contact: {} }),
}))

afterEach(cleanup)

describe('ContactBlock block', () => {
  it('lays out the office, the contact form and the careers note', async () => {
    const { container } = render(
      await ContactBlockBlock({ ...contactBlockSeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('c-wrap')
    expect(container.querySelector('.c-l .t40')?.textContent).toContain('Worli, Mumbai')
    expect(container.querySelector('form.cf .intro')).not.toBeNull()
    // The reference's six fields, then the consent box (M8), linked to the privacy notice.
    expect(container.querySelectorAll('form.cf .f:not(.chk)')).toHaveLength(6)
    expect(container.querySelector('form.cf .f.chk a')?.getAttribute('href')).toBe('/privacy')
    expect(container.querySelector('.sel-btn .ph-t')?.textContent).toBe('Choose a division')
    expect(container.querySelector('.c-car .b14')?.textContent).toContain('Select Careers')
    expect(container.querySelector('h1, h2')).toBeNull()
    expectOnlyFieldText(container, contactBlockSeed)
  })
})
