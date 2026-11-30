import { describe, expect, it } from 'vitest'

import { visitDateOf } from './from-answers'

describe('visitDateOf', () => {
  it('reads the form’s DD / MM / YYYY, with any separator, and ISO dates', () => {
    expect(visitDateOf('05 / 01 / 2027')).toBe('2027-01-05T12:00:00.000Z')
    expect(visitDateOf('5.1.2027')).toBe('2027-01-05T12:00:00.000Z')
    expect(visitDateOf('2027-01-05')).toBe('2027-01-05T12:00:00.000Z')
  })

  it('refuses what isn’t a real date', () => {
    expect(visitDateOf('31 / 02 / 2027')).toBeNull()
    expect(visitDateOf('next Tuesday')).toBeNull()
    expect(visitDateOf('12 / 13 / 2027')).toBeNull()
  })
})
