import { afterEach, describe, expect, it, vi } from 'vitest'

import { hasCronSecret } from './cron-secret'

const withAuth = (value?: string) => new Headers(value ? { authorization: value } : {})

describe('hasCronSecret', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('accepts the bearer secret only', () => {
    vi.stubEnv('CRON_SECRET', 'right-secret')
    expect(hasCronSecret(withAuth('Bearer right-secret'))).toBe(true)
    expect(hasCronSecret(withAuth('Bearer wrong-secret'))).toBe(false)
    expect(hasCronSecret(withAuth('right-secret'))).toBe(false)
    expect(hasCronSecret(withAuth())).toBe(false)
  })

  it('refuses everything when no secret is set', () => {
    vi.stubEnv('CRON_SECRET', '')
    expect(hasCronSecret(withAuth('Bearer '))).toBe(false)
    expect(hasCronSecret(withAuth())).toBe(false)
  })
})
