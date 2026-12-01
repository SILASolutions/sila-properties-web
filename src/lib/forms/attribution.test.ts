import { describe, expect, it } from 'vitest'

import { encodeAttribution, firstTouch, readAttribution, sourceOf } from './attribution'

const NOW = new Date('2026-11-06T10:00:00.000Z')

describe('firstTouch', () => {
  it('keeps the UTM tags and the landing page', () => {
    const url = new URL('https://site.test/services?utm_source=linkedin&utm_campaign=launch&x=1')
    expect(firstTouch(url, null, NOW)).toEqual({
      utm: { source: 'linkedin', campaign: 'launch' },
      referrer: undefined,
      landing: '/services?utm_source=linkedin&utm_campaign=launch&x=1',
      at: NOW.toISOString(),
    })
  })

  it('keeps a referrer from another site, never one from this site', () => {
    const url = new URL('https://site.test/about')
    expect(firstTouch(url, 'https://www.google.com/', NOW)?.referrer).toBe(
      'https://www.google.com/',
    )
    expect(firstTouch(url, 'https://site.test/', NOW)).toBeNull()
    expect(firstTouch(url, null, NOW)).toBeNull()
  })
})

describe('the cookie', () => {
  it('reads back what was written, and nothing else', () => {
    const touch = firstTouch(new URL('https://site.test/?utm_source=x'), null, NOW)!
    expect(readAttribution(encodeAttribution(touch))).toEqual(touch)
    expect(readAttribution('not json')).toBeNull()
    expect(readAttribution(encodeURIComponent('{"utm":{"source":42}}'))).toBeNull()
    expect(readAttribution(undefined)).toBeNull()
  })
})

describe('sourceOf', () => {
  it('prefers the UTM source, then the referring site, then "direct"', () => {
    expect(sourceOf({ utm: { source: 'newsletter' }, referrer: 'https://google.com' })).toBe(
      'newsletter',
    )
    expect(sourceOf({ referrer: 'https://www.google.com/search?q=sila' })).toBe('google.com')
    expect(sourceOf({})).toBe('direct')
  })
})
