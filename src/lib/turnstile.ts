/**
 * Cloudflare Turnstile's server-side check (BLUEPRINT §8.1). A missing or rejected token blocks
 * the submission. When Cloudflare can't be reached, the submission goes through: the honeypot
 * and the rate limit still apply, and an outage elsewhere never loses a lead.
 */
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export type TurnstileResult =
  { ok: true; checked: boolean } | { ok: false; reason: 'missing' | 'rejected' }

export async function verifyTurnstile({
  secret,
  token,
  ip,
  fetcher = fetch,
}: {
  secret: string
  token: string | undefined
  ip?: string
  fetcher?: typeof fetch
}): Promise<TurnstileResult> {
  if (!token) return { ok: false, reason: 'missing' }
  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set('remoteip', ip)
  try {
    const response = await fetcher(VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) return { ok: true, checked: false }
    const result = (await response.json()) as { success?: boolean }
    return result.success ? { ok: true, checked: true } : { ok: false, reason: 'rejected' }
  } catch {
    return { ok: true, checked: false }
  }
}
