import { describe, expect, it } from 'vitest'

import { BLOCK_SAMPLES } from '@/blocks/samples'

import { type SeedRefs, toInput } from './to-input'

const PAGES: Record<string, number> = { '/contact': 501, '/services': 502 }

const refs: SeedRefs = {
  stat: (key) => 1000 + key.length,
  media: ({ filename }) => (filename.startsWith('fg-') ? 2000 : null),
  division: (slug) => ({ facilities: 31, advisory: 32, equipment: 33, food: 34 })[slug] ?? 39,
  form: () => 41,
  project: (slug) => 600 + slug.length,
  client: (name) => 700 + name.length,
  page: (path) => PAGES[path],
}

/** Every object left in a converted block, at any depth. */
function objects(value: unknown, found: Record<string, unknown>[] = []) {
  if (Array.isArray(value)) value.forEach((item) => objects(item, found))
  else if (value && typeof value === 'object') {
    found.push(value as Record<string, unknown>)
    Object.values(value).forEach((item) => objects(item, found))
  }
  return found
}

describe('toInput', () => {
  it('swaps related documents for ids and drops row ids', () => {
    const input = toInput(
      {
        id: 'row',
        stat: {
          id: 7,
          key: 'sqft',
          value: '450M+',
          label: 'x',
          createdAt: 'c',
          updatedAt: 'u',
        },
        image: { id: 0, filename: 'fg-home-inset.jpg', mimeType: 'image/jpeg', alt: 'a' },
        missing: { id: 0, filename: 'ld-x.jpg', mimeType: 'image/jpeg', alt: 'a' },
      },
      refs,
    )
    expect(input).toEqual({ stat: 1004, image: 2000, missing: null })
  })

  it('swaps projects for their ids by slug, and clients by name', () => {
    const doc = { id: 0, createdAt: 'c', updatedAt: 'u' }
    expect(
      toInput(
        {
          projects: [{ ...doc, name: 'Altimus', slug: 'altimus-mumbai', geo: {} }],
          clients: [{ ...doc, name: 'Godrej', showOnHome: true }],
        },
        refs,
      ),
    ).toEqual({ projects: [614], clients: [706] })
  })

  it('links seeded pages by reference and keeps other URLs', () => {
    expect(
      toInput({ type: 'external', url: '/contact', label: 'Go', style: 'arrow' }, refs),
    ).toEqual({ type: 'internal', page: 501, label: 'Go', style: 'arrow' })
    expect(toInput({ type: 'external', url: '/services/advisory#fm360' }, refs)).toEqual({
      type: 'external',
      url: '/services/advisory#fm360',
    })
  })

  it.each(BLOCK_SAMPLES.map(({ name, block }) => [name, block] as const))(
    'leaves no populated document or row id in %s',
    (_name, block) => {
      for (const object of objects(toInput(block, refs))) {
        expect(object).not.toHaveProperty('createdAt')
        expect(object).not.toHaveProperty('id')
        expect(object).not.toHaveProperty('mimeType')
      }
    },
  )
})
