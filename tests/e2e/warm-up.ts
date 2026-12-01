import { chromium, type FullConfig } from '@playwright/test'

/** Routes a fresh dev server compiles on first request, slowest (the admin) included. */
const ROUTES = [
  '/',
  '/_kitchen-sink',
  '/_kitchen-sink/scroll',
  '/_kitchen-sink/blocks',
  '/admin/login',
]

/**
 * A fresh dev server compiles each route on its first request, which can take longer than a
 * test's timeout. This opens the main routes once in a browser before the tests start: the
 * server compiles the pages, and the browser's requests compile their scripts, which the dev
 * server only builds when a browser asks for them. Deployed builds (PREVIEW_URL) are already
 * compiled. Playwright requires a default export here.
 */
export default async function warmUp(config: FullConfig) {
  if (process.env.PREVIEW_URL) return
  const baseURL = config.projects[0]?.use.baseURL
  if (!baseURL) return
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    for (const route of ROUTES) {
      await page
        .goto(new URL(route, baseURL).href, { waitUntil: 'load', timeout: 180_000 })
        .catch(() => {})
    }
    await fetch(new URL('/api/users/me', baseURL), { signal: AbortSignal.timeout(60_000) }).catch(
      () => {},
    )
  } finally {
    await browser.close()
  }
}
