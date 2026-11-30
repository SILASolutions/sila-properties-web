import { createHmac } from 'node:crypto'

import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

/**
 * A sliding-window rate limit kept in Payload's key-value store, which lives in the database, so
 * the limit holds across serverless instances (BLUEPRINT §8.1). A key is an HMAC of what it
 * counts, so no IP address is stored.
 */
export type RateLimitRule = { limit: number; windowMs: number }

export type RateLimitResult = { ok: true; remaining: number } | { ok: false; retryAfter: number }

/** Public forms: 5 submissions per 10 minutes per IP. */
export const FORM_SUBMISSIONS: RateLimitRule = { limit: 5, windowMs: 10 * 60_000 }

type Window = { hits: number[] }
type Attempt = (hits: number[]) => { result: RateLimitResult; hits: number[] }

export type RateStore = Pick<Payload['kv'], 'get' | 'set' | 'delete' | 'keys'> & {
  /** Reads a window, applies an attempt and writes it back as one step that others wait for. */
  atomic?: (key: string, attempt: Attempt) => Promise<RateLimitResult>
}

/**
 * Payload's key-value store, safe under a burst (M13). Read, then write, lets ten requests at
 * once all read the same window and all pass; in Postgres an attempt locks its window's row
 * while it reads and writes it, so parallel attempts are counted one after another.
 */
export function rateStore(payload: Payload): RateStore {
  const kv = payload.kv
  const store: RateStore = {
    get: kv.get.bind(kv),
    set: kv.set.bind(kv),
    delete: kv.delete.bind(kv),
    keys: kv.keys.bind(kv),
  }
  // Payload types its adapter generically; this site's is always Postgres (BLUEPRINT §1).
  const { drizzle, tables } = payload.db as unknown as Partial<PostgresAdapter>
  const table = tables?.payload_kv
  if (!drizzle || !table) return store
  store.atomic = async (key, attempt) => {
    const { sql } = await import('@payloadcms/db-postgres')
    return drizzle.transaction(async (tx) => {
      const empty = JSON.stringify({ hits: [] } satisfies Window)
      await tx.execute(
        sql`insert into ${table} ("key", "data") values (${key}, ${empty}::jsonb) on conflict ("key") do nothing`,
      )
      const { rows } = await tx.execute(
        sql`select "data" from ${table} where "key" = ${key} for update`,
      )
      const { result, hits } = attempt((rows[0]?.data as Window | undefined)?.hits ?? [])
      if (result.ok) {
        const next = JSON.stringify({ hits } satisfies Window)
        await tx.execute(sql`update ${table} set "data" = ${next}::jsonb where "key" = ${key}`)
      }
      return result
    })
  }
  return store
}

const PREFIX = 'rate:'

/** The window after one more attempt at `now`: allowed attempts are recorded, refused ones aren't. */
export function nextWindow(hits: number[], now: number, { limit, windowMs }: RateLimitRule) {
  const recent = hits.filter((at) => now - at < windowMs)
  if (recent.length >= limit) {
    const retryAfter = Math.max(1, Math.ceil((recent[0]! + windowMs - now) / 1000))
    return { result: { ok: false, retryAfter } as RateLimitResult, hits: recent }
  }
  const next = [...recent, now]
  return { result: { ok: true, remaining: limit - next.length } as RateLimitResult, hits: next }
}

export const rateKey = (scope: string, who: string, secret: string) =>
  `${PREFIX}${scope}:${createHmac('sha256', secret).update(who).digest('hex').slice(0, 32)}`

/** Drops windows with no attempt left inside them (now and then, on a later attempt). */
async function purge(store: RateStore, now: number, windowMs: number) {
  for (const key of await store.keys()) {
    if (!key.startsWith(PREFIX)) continue
    const window = await store.get<Window>(key)
    if (!window?.hits.some((at) => now - at < windowMs)) await store.delete(key)
  }
}

export async function rateLimit(
  store: RateStore,
  { scope, who, secret }: { scope: string; who: string; secret: string },
  rule: RateLimitRule,
  now = Date.now(),
): Promise<RateLimitResult> {
  const key = rateKey(scope, who, secret)
  const attempt: Attempt = (hits) => nextWindow(hits, now, rule)
  let result: RateLimitResult
  if (store.atomic) {
    result = await store.atomic(key, attempt)
  } else {
    const next = attempt((await store.get<Window>(key))?.hits ?? [])
    if (next.result.ok) await store.set(key, { hits: next.hits } satisfies Window)
    result = next.result
  }
  if (Math.random() < 0.02) await purge(store, now, rule.windowMs).catch(() => {})
  return result
}
