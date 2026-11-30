import { describe, expect, it } from 'vitest'

import { isReleased, releaseToken, releaseUrl } from './release'

const NOW = Date.UTC(2026, 10, 6, 10, 0, 0)

describe('release tokens', () => {
  it('release one file, for ten minutes', () => {
    const token = releaseToken('brochure.pdf', 'secret', NOW)
    expect(isReleased('brochure.pdf', token, 'secret', NOW)).toBe(true)
    expect(isReleased('brochure.pdf', token, 'secret', NOW + 9 * 60_000)).toBe(true)
    expect(isReleased('brochure.pdf', token, 'secret', NOW + 11 * 60_000)).toBe(false)
  })

  it('release nothing else: another file, another secret, a changed token', () => {
    const token = releaseToken('brochure.pdf', 'secret', NOW)
    expect(isReleased('report.pdf', token, 'secret', NOW)).toBe(false)
    expect(isReleased('brochure.pdf', token, 'other', NOW)).toBe(false)
    const [expires, signature] = token.split('.')
    expect(isReleased('brochure.pdf', `${Number(expires) + 600}.${signature}`, 'secret', NOW)).toBe(
      false,
    )
    expect(isReleased('brochure.pdf', undefined, 'secret', NOW)).toBe(false)
    expect(isReleased('brochure.pdf', token, '', NOW)).toBe(false)
  })

  it('build the file route’s address', () => {
    expect(releaseUrl('a b.pdf', 'secret', NOW)).toMatch(
      /^\/api\/download-files\/file\/a%20b\.pdf\?release=\d+\.[\w-]+$/,
    )
  })
})
