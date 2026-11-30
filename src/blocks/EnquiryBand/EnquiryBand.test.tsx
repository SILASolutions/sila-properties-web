import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectOnlyFieldText } from '../test-utils'
import { EnquiryBandBlock } from './Component'
import { enquiryBandSeed } from './seed'

// The forms' words (UI Strings): each reads as its own key here.
const { forms } = vi.hoisted(() => ({
  forms: new Proxy({}, { get: (_, key) => String(key) }) as Record<string, string>,
}))
vi.mock('@/lib/page-paths', () => ({ pagePaths: async () => ({ en: '/privacy', hi: '/privacy' }) }))
vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async (slug: string) => (slug === 'ui-strings' ? { forms } : {}),
}))

afterEach(cleanup)

describe('EnquiryBand block', () => {
  it('sets the title and line beside the quick form, the division preselected', async () => {
    const { container } = render(
      await EnquiryBandBlock({ ...enquiryBandSeed, locale: 'en', isFirst: false }),
    )
    const section = container.querySelector('section')!
    expect(section.className).toContain('enq')
    expect(section.className).toContain('navy')
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('t48')
    const form = container.querySelector('form.qf')!
    expect(form.getAttribute('data-pre')).toBe('facilities')
    expect(screen.getByLabelText('Email').getAttribute('placeholder')).toBe('name@company.com')
    expect(container.querySelector('.sel-btn .sv')?.textContent).toBe('Facilities')
    expect(screen.getByRole('button', { name: /Enquire Now/ }).className).toContain('light')
    expectOnlyFieldText(container, enquiryBandSeed)
  })
})
