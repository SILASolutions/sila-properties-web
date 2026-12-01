import { expect, test } from '@playwright/test'

/**
 * ADR-0017: the site is in English only, at the root. /en/... and the retired Hindi addresses
 * lead to the English page; a browser preferring Hindi still gets English; pages name only
 * English (and x-default); the sitemap lists English addresses; there's no language switcher.
 */

test('/en paths redirect to the root, so English has one address', async ({ request }) => {
  const response = await request.get('/en/about', { maxRedirects: 0 })
  expect(response.status()).toBe(308)
  expect(response.headers().location).toMatch(/\/about$/)
})

test('the retired Hindi addresses redirect to the English page', async ({ request }) => {
  for (const [from, to] of [
    ['/hi', '/'],
    ['/hi/about', '/about'],
    ['/hi/services/facilities', '/services/facilities'],
  ] as const) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect(response.status(), from).toBe(308)
    expect(new URL(response.headers().location!, 'http://site').pathname, from).toBe(to)
  }
})

test('a browser that prefers Hindi still gets English, at the same address', async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: 'hi-IN' })
  const page = await context.newPage()
  await page.goto('/about?still')
  await expect(page).toHaveURL(/\/about\?still$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await context.close()
})

test('a page names English as its only language, and its canonical address', async ({ page }) => {
  await page.goto('/about?still')
  const languages = await page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('hreflang')))
  expect(languages.sort()).toEqual(['en', 'x-default'])
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/about$/)
})

test('the sitemap lists English addresses only', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain('/about')
  expect(sitemap).not.toMatch(/\/hi(\/|<)/)
  expect(sitemap).not.toContain('hreflang="hi"')
})

test('there is no language switcher in the nav, the menu or the footer', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/about?still')
    await expect(page.locator('.lang')).toHaveCount(0)
    await expect(page.locator('a[hreflang]')).toHaveCount(0)
  }
})
