/**
 * The visitor's IP address. Vercel sets both headers to the client's address and overwrites what
 * a client sends; locally they're whatever the request carries (the tests use that to stand in
 * for different visitors).
 */
export function clientIp(headers: Headers): string | null {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    null
  )
}
