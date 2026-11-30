import { describe, expect, it } from 'vitest'

import { FORM_SUBMISSIONS, nextWindow, rateKey, rateLimit } from './rate-limit'

const MINUTE = 60_000

/** Payload's key-value store, in memory. */
function memoryStore() {
  const map = new Map<string, unknown>()
  return {
    map,
    get: async <T>(key: string) => (map.get(key) as T) ?? null,
    set: async (key: string, value: unknown) => void map.set(key, value),
    delete: async (key: string) => void map.delete(key),
    keys: async () => [...map.keys()],
  }
}

describe('nextWindow', () => {
  it('allows five in ten minutes, then says when to come back', () => {
    let hits: number[] = []
    for (let i = 0; i < 5; i++) {
      const next = nextWindow(hits, i * MINUTE, FORM_SUBMISSIONS)
      expect(next.result.ok).toBe(true)
      hits = next.hits
    }
    const refused = nextWindow(hits, 5 * MINUTE, FORM_SUBMISSIONS)
    // The first attempt leaves the window at minute 10: five minutes from now.
    expect(refused.result).toEqual({ ok: false, retryAfter: 300 })
    expect(refused.hits).toHaveLength(5)
    expect(nextWindow(hits, 10 * MINUTE, FORM_SUBMISSIONS).result.ok).toBe(true)
  })
})

describe('rateKey', () => {
  it('keys by a keyed hash of the IP, never the IP itself', () => {
    const key = rateKey('forms', '203.0.113.9', 'secret')
    expect(key).toMatch(/^rate:forms:[0-9a-f]{32}$/)
    expect(key).not.toContain('203.0.113.9')
    expect(rateKey('forms', '203.0.113.9', 'other')).not.toBe(key)
  })
})

describe('rateLimit', () => {
  it('counts each IP apart, in the store', async () => {
    const store = memoryStore()
    const who = (ip: string) => ({ scope: 'forms', who: ip, secret: 's' })
    for (let i = 0; i < 5; i++) {
      expect((await rateLimit(store, who('a'), FORM_SUBMISSIONS, i)).ok).toBe(true)
    }
    expect((await rateLimit(store, who('a'), FORM_SUBMISSIONS, 5)).ok).toBe(false)
    expect((await rateLimit(store, who('b'), FORM_SUBMISSIONS, 5)).ok).toBe(true)
    expect(store.map.size).toBe(2)
  })
})
