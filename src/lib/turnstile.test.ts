import { describe, expect, it, vi } from 'vitest'

import { verifyTurnstile } from './turnstile'

const answering = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch

describe('verifyTurnstile', () => {
  it('asks Cloudflare with the secret, the token and the IP', async () => {
    const fetcher = answering(200, { success: true })
    expect(await verifyTurnstile({ secret: 's', token: 't', ip: '203.0.113.9', fetcher })).toEqual({
      ok: true,
      checked: true,
    })
    const [url, init] = (fetcher as unknown as { mock: { calls: [string, RequestInit][] } }).mock
      .calls[0]!
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
    expect(String(init.body)).toBe('secret=s&response=t&remoteip=203.0.113.9')
  })

  it('blocks a missing or rejected token', async () => {
    expect(await verifyTurnstile({ secret: 's', token: undefined })).toEqual({
      ok: false,
      reason: 'missing',
    })
    const fetcher = answering(200, { success: false, 'error-codes': ['invalid-input-response'] })
    expect(await verifyTurnstile({ secret: 's', token: 't', fetcher })).toEqual({
      ok: false,
      reason: 'rejected',
    })
  })

  it('lets the submission through, unchecked, when Cloudflare can’t be reached', async () => {
    expect(await verifyTurnstile({ secret: 's', token: 't', fetcher: answering(503, {}) })).toEqual(
      { ok: true, checked: false },
    )
    const failing = vi.fn(async () => {
      throw new TypeError('fetch failed')
    }) as unknown as typeof fetch
    expect(await verifyTurnstile({ secret: 's', token: 't', fetcher: failing })).toEqual({
      ok: true,
      checked: false,
    })
  })
})
