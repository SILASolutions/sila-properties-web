import { describe, expect, it, vi } from 'vitest'

vi.mock('./cms', () => ({ payloadClient: vi.fn() }))

const { pathsOf } = await import('./page-paths')

describe('pathsOf', () => {
  it('keeps the home page at the root', () => {
    expect(pathsOf({ en: 'home' }, {})).toEqual({ en: '/' })
  })

  it('uses the nested URL', () => {
    const crumbs = { en: [{ url: '/services' }, { url: '/services/food' }] }
    expect(pathsOf({ en: 'food' }, crumbs)).toEqual({ en: '/services/food' })
  })

  it('falls back to the slug when a page has no breadcrumbs yet', () => {
    expect(pathsOf({ en: 'about' }, null)).toEqual({ en: '/about' })
  })
})
