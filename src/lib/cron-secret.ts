import { timingSafeEqual } from 'node:crypto'

/**
 * Whether a request carries `Authorization: Bearer CRON_SECRET`, compared in constant time. Never
 * true when no secret is set. Vercel Cron and src/lib/local-cron.ts send it.
 */
export function hasCronSecret(headers: Headers): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const given = Buffer.from(headers.get('authorization') ?? '')
  return given.length === expected.length && timingSafeEqual(given, expected)
}
