/**
 * What a real browser says about a request from the site's own pages: its origin (on writes)
 * and that it's same-origin (on everything). Payload takes the sign-in cookie only on such
 * requests (its CSRF allowlist, payload.config.ts). Playwright's API client sends neither, so a
 * client that signs in through the API and then uses the cookie sends these itself.
 */
export const fromTheSite = (baseURL: string | undefined) => ({
  origin: new URL(baseURL ?? 'http://localhost:3000').origin,
  'sec-fetch-site': 'same-origin',
})
