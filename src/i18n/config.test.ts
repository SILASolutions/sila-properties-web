import { describe, expect, it } from 'vitest'

import { defaultLocale, isLocale, locales } from './config'

describe('the site language', () => {
  it('is English only (ADR-0017)', () => {
    expect(locales).toEqual(['en'])
    expect(defaultLocale).toBe('en')
    expect(isLocale('en')).toBe(true)
    expect(isLocale('hi')).toBe(false)
  })
})
