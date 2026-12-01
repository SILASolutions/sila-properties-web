import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Releasing a download's file (M10, BLUEPRINT §8.3): a short-lived token, signed with the
 * server's secret, that lets one request fetch one file. Payload's file route checks it in the
 * file collection's read access (src/payload/access/roles.ts); on Supabase Storage the route then
 * redirects to a presigned address of its own.
 */
export const RELEASE_MINUTES = 10

const signature = (filename: string, expires: number, secret: string) =>
  createHmac('sha256', secret).update(`${filename}\n${expires}`).digest('base64url')

export function releaseToken(
  filename: string,
  secret: string,
  now = Date.now(),
  minutes = RELEASE_MINUTES,
): string {
  const expires = Math.floor(now / 1000) + minutes * 60
  return `${expires}.${signature(filename, expires, secret)}`
}

export function isReleased(
  filename: string,
  token: unknown,
  secret: string,
  now = Date.now(),
): boolean {
  if (typeof token !== 'string' || !secret) return false
  const [expiresText, given] = token.split('.')
  const expires = Number(expiresText)
  if (!given || !Number.isInteger(expires) || expires * 1000 < now) return false
  const expected = Buffer.from(signature(filename, expires, secret))
  const actual = Buffer.from(given)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

/** The address that releases a file for a few minutes. */
export const releaseUrl = (filename: string, secret: string, now = Date.now()) =>
  `/api/download-files/file/${encodeURIComponent(filename)}?release=${releaseToken(filename, secret, now)}`
