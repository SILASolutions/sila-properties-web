import { describe, expect, it } from 'vitest'

import {
  ANALYTICS_COOKIES,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  consentCookie,
  readConsent,
} from './consent'

const valueOf = (cookie: string) => cookie.split('; ')[0]!

describe('consent', () => {
  it('is nothing until the visitor chooses', () => {
    expect(readConsent('')).toBeNull()
    expect(readConsent('other=1; sila-first-touch=x')).toBeNull()
  })

  it('reads back what was chosen, among other cookies', () => {
    const when = new Date('2026-11-06T10:00:00.000Z')
    const cookie = consentCookie({ analytics: true, marketing: false }, when)
    expect(readConsent(`a=1; ${valueOf(cookie)}; b=2`)).toEqual({
      version: 1,
      analytics: true,
      marketing: false,
      at: '2026-11-06T10:00:00.000Z',
    })
  })

  it('lasts six months, for the whole site, and stays first-party', () => {
    const cookie = consentCookie({ analytics: false, marketing: false })
    expect(cookie).toContain(`Max-Age=${CONSENT_MAX_AGE}`)
    expect(cookie).toContain('Path=/')
    expect(cookie).toContain('SameSite=Lax')
    expect(cookie).toContain('Secure')
    expect(consentCookie({ analytics: false, marketing: false }, new Date(), false)).not.toContain(
      'Secure',
    )
  })

  it('asks again when the question changes, or the cookie is damaged', () => {
    const old = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify({ version: 0, analytics: true }))}`
    expect(readConsent(old)).toBeNull()
    expect(readConsent(`${CONSENT_COOKIE}=%7Bnot-json`)).toBeNull()
  })

  it('knows the cookies analytics leave behind, and only those', () => {
    for (const name of ['_ga', '_ga_ABC123', '_gid', '_clck', '_clsk']) {
      expect(ANALYTICS_COOKIES.test(name), name).toBe(true)
    }
    for (const name of [CONSENT_COOKIE, 'sila-first-touch', 'payload-token']) {
      expect(ANALYTICS_COOKIES.test(name), name).toBe(false)
    }
  })
})
