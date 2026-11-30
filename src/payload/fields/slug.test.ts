import { describe, expect, it } from 'vitest'

import { fillSlugFrom, slugify } from './slug'

const fill = (args: { value?: unknown; data?: Record<string, unknown>; originalDoc?: unknown }) =>
  fillSlugFrom('name')(args as never)

describe('slugs', () => {
  it('are lowercase words joined by hyphens, with "&" spelled out', () => {
    expect(slugify('Godrej One & Godrej Two')).toBe('godrej-one-and-godrej-two')
    expect(slugify('  B.D. Somani School, Mumbai ')).toBe('b-d-somani-school-mumbai')
    expect(slugify('मुंबई')).toBe('')
  })

  it('fill a new document’s empty slug from its name', () => {
    expect(fill({ value: '', data: { name: 'Altimus, Mumbai' } })).toBe('altimus-mumbai')
    expect(fill({ value: undefined, data: { name: 'Altimus' }, originalDoc: {} })).toBe('altimus')
  })

  it('leave a slug alone: one given, or one the document already has', () => {
    expect(fill({ value: 'my-own', data: { name: 'Altimus' } })).toBe('my-own')
    expect(
      fill({ value: undefined, data: { name: 'Renamed' }, originalDoc: { slug: 'altimus' } }),
    ).toBeUndefined()
  })

  it('leave it empty when there is nothing to make one from', () => {
    expect(fill({ value: '', data: { name: 'मुंबई' } })).toBe('')
    expect(fill({ value: '', data: {} })).toBe('')
  })
})
