import { describe, expect, it } from 'vitest'

import { isCurrent } from './is-current'

describe('isCurrent', () => {
  it('marks the page and its children', () => {
    expect(isCurrent('/about', '/about')).toBe(true)
    expect(isCurrent('/services', '/services/facilities')).toBe(true)
    expect(isCurrent('/services', '/servicesx')).toBe(false)
    expect(isCurrent('/', '/')).toBe(true)
    expect(isCurrent('/', '/about')).toBe(false)
  })

  it('marks the same link on a page pre-rendered under its language (ADR-0017)', () => {
    expect(isCurrent('/about', '/en/about')).toBe(true)
    expect(isCurrent('/services', '/en/services/food')).toBe(true)
    expect(isCurrent('/', '/en')).toBe(true)
    expect(isCurrent('/', '/en/about')).toBe(false)
    // A page whose own slug starts with the language's letters keeps them.
    expect(isCurrent('/energy', '/energy')).toBe(true)
    expect(isCurrent('/energy', '/en/energy')).toBe(true)
  })
})
