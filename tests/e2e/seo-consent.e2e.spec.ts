import { type APIRequestContext, expect, type Page, request, test } from '@playwright/test'
import type { Payload } from 'payload'

import type { SiteSetting, User } from '../../src/payload-types'
import { localPayload } from './payload'
import { fromTheSite } from './from-the-site'

/**
 * M12 acceptance: no analytics request before consent; once the visitor accepts, GA4 and Clarity
 * load and the site's events reach GA4's queue; the footer's Cookie settings withdraws consent;
 * the reference's hash routes go to their pages; robots.txt, the sitemap, structured data and
 * the share cards are there. GA4's and Clarity's scripts are answered here, so no request leaves
 * for Google or Microsoft; DebugView itself is checked with the real property at launch.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const GA4 = 'G-E2ETEST01'
const CLARITY = 'e2eclarity'
const ANALYTICS = /googletagmanager\.com|google-analytics\.com|clarity\.ms/

let cms: Payload
let admin: User
let api: APIRequestContext
let saved: SiteSetting['analytics'] | undefined

/** Site Settings through the site, so it refreshes its own cache. */
async function setAnalytics(analytics: SiteSetting['analytics']) {
  const response = await api.post('/api/globals/site-settings', { data: { analytics } })
  expect(response.ok(), await response.text()).toBe(true)
}

test.beforeAll(async () => {
  test.setTimeout(120_000)
  cms = await localPayload()
  admin = await cms.create({
    collection: 'users',
    data: {
      name: 'E2E super admin',
      email: `e2e-admin-${RUN}@test.local`,
      password: PASSWORD,
      roles: ['superAdmin'],
    },
    context: { keepRoles: true },
  })
  const baseURL = test.info().project.use.baseURL
  api = await request.newContext({ baseURL, extraHTTPHeaders: fromTheSite(baseURL) })
  const login = await api.post('/api/users/login', {
    data: { email: admin.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
  saved = (await cms.findGlobal({ slug: 'site-settings' })).analytics
  await setAnalytics({ ga4Id: GA4, clarityId: CLARITY })
})

test.afterAll(async () => {
  if (api) {
    await setAnalytics(saved ?? { ga4Id: null, clarityId: null }).catch(() => {})
    await api.dispose()
  }
  if (admin) await cms.delete({ collection: 'users', id: admin.id }).catch(() => {})
})

/** A visitor who hasn't chosen yet, with GA4's and Clarity's scripts answered here. */
async function visitor(page: Page) {
  await page.context().clearCookies()
  const outside: string[] = []
  page.on('request', (r) => {
    if (ANALYTICS.test(r.url())) outside.push(r.url())
  })
  await page.route(ANALYTICS, (route) =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }),
  )
  return outside
}

/** The events gtag has queued for GA4, by name. */
const events = (page: Page) =>
  page.evaluate(() =>
    ((window as { dataLayer?: IArguments[] }).dataLayer ?? [])
      .map((entry) => Array.from(entry))
      .filter((entry) => entry[0] === 'event')
      .map((entry) => ({ name: entry[1] as string, params: entry[2] as Record<string, unknown> })),
  )

test.describe('consent and analytics', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('nothing that needs consent loads before it', async ({ page }) => {
    const outside = await visitor(page)
    await page.goto('/about?still')
    const banner = page.getByRole('region', { name: 'Cookies' })
    await expect(banner).toBeVisible()
    await expect(banner.getByRole('button', { name: 'Necessary only' })).toBeVisible()
    await expect(banner.getByRole('button', { name: 'Accept all' })).toBeVisible()
    await page.keyboard.press('PageDown')
    await page.waitForTimeout(1_500)
    expect(outside).toEqual([])
    expect(await page.evaluate(() => typeof (window as { gtag?: unknown }).gtag)).toBe('undefined')

    // "Necessary only": the banner goes, and still nothing loads, on this page or the next.
    await banner.getByRole('button', { name: 'Necessary only' }).click()
    await expect(banner).toBeHidden()
    await page.goto('/contact?still')
    await expect(page.getByRole('region', { name: 'Cookies' })).toHaveCount(0)
    expect(outside).toEqual([])
  })

  test('once accepted, GA4 and Clarity load and the events reach GA4', async ({ page }) => {
    const outside = await visitor(page)
    await page.goto('/about?still')
    await page
      .getByRole('region', { name: 'Cookies' })
      .getByRole('button', { name: 'Accept all' })
      .click()
    await expect.poll(() => outside.some((url) => url.includes(`gtag/js?id=${GA4}`))).toBe(true)
    await expect
      .poll(() => outside.some((url) => url.includes(`clarity.ms/tag/${CLARITY}`)))
      .toBe(true)

    // The home page, moving (sections are counted as the snap scroller settles on them).
    await page.goto('/')
    await page.waitForFunction(() => '__silaSnap' in window)
    // Clicks are counted, but kept from leaving the page so its queue can be read.
    await page.evaluate(() =>
      window.addEventListener('click', (event) => event.preventDefault(), { capture: true }),
    )
    // The preloader holds the page still for its first moments, so the key is pressed until a
    // section settles.
    const viewed = async () => (await events(page)).some((e) => e.name === 'scroll_section_view')
    await expect
      .poll(
        async () => {
          if (!(await viewed())) await page.keyboard.press('PageDown')
          return viewed()
        },
        { timeout: 20_000, intervals: [1_000] },
      )
      .toBe(true)
    await page.locator('[data-cta]').first().dispatchEvent('click')
    await page.evaluate(() => {
      const link = Object.assign(document.createElement('a'), {
        href: '/api/download/1',
        textContent: 'file',
      })
      document.body.append(link)
      link.click()
    })
    const names = (await events(page)).map((e) => e.name)
    expect(names).toEqual(expect.arrayContaining(['scroll_section_view', 'cta_click', 'download']))

    // An enquiry: lead_submit, with its division.
    await page.goto('/contact?division=facilities&still')
    const form = page.locator('form.cf')
    await form.getByLabel('Name').fill('Asha E2E')
    await form.getByLabel('Email').fill(`e2e-consent-${RUN}@example.test`)
    await form.getByRole('checkbox').check()
    await form.getByRole('button', { name: /Submit/ }).click()
    await expect(form.getByRole('status')).toContainText('Asha', { timeout: 30_000 })
    expect(await events(page)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'lead_submit',
          params: expect.objectContaining({ division: 'facilities' }),
        }),
      ]),
    )
    await cms
      .delete({
        collection: 'leads',
        where: { email: { equals: `e2e-consent-${RUN}@example.test` } },
      })
      .catch(() => {})
  })

  test('the footer’s Cookie settings withdraws consent: analytics stop and their cookies go', async ({
    page,
  }) => {
    const outside = await visitor(page)
    await page.goto('/about?still')
    await page
      .getByRole('region', { name: 'Cookies' })
      .getByRole('button', { name: 'Accept all' })
      .click()
    await expect.poll(() => outside.length).toBeGreaterThan(0)
    await page.context().addCookies([
      { name: '_ga', value: 'GA1.1.1', url: page.url() },
      { name: '_clck', value: 'x', url: page.url() },
    ])

    await page.locator('footer').getByRole('button', { name: 'Cookie settings' }).click()
    const banner = page.getByRole('region', { name: 'Cookies' })
    await expect(banner).toBeFocused()
    await expect(banner.getByRole('checkbox', { name: 'Analytics' })).toBeChecked()
    await banner.getByRole('checkbox', { name: 'Analytics' }).uncheck()
    await Promise.all([
      page.waitForEvent('load'),
      banner.getByRole('button', { name: 'Save choices' }).click(),
    ])
    const names = (await page.context().cookies()).map((cookie) => cookie.name)
    expect(names).not.toContain('_ga')
    expect(names).not.toContain('_clck')
    const before = outside.length
    await page.goto('/contact?still')
    await page.waitForTimeout(1_000)
    expect(outside.length).toBe(before)
  })
})

test('the reference’s hash routes go to their pages', async ({ page }) => {
  await page.goto('/#about')
  await expect(page).toHaveURL(/\/about$/)
  await page.goto('/#facilities')
  await expect(page).toHaveURL(/\/services\/facilities$/)
  await page.goto('/#contact')
  await expect(page).toHaveURL(/\/contact$/)
  // An unknown hash stays on the home page, as it did in the reference.
  await page.goto('/#home-c')
  await expect(page).toHaveURL(/\/#home-c$/)
})

test('robots.txt, the sitemap, structured data and share cards', async ({
  page,
  request: http,
}) => {
  const robots = await (await http.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /admin')
  expect(robots).toContain('Allow: /api/og')
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/)
  const sitemap = await (await http.get('/sitemap.xml')).text()
  for (const path of ['/about', '/projects/altimus-mumbai', '/careers/']) {
    expect(sitemap).toContain(path)
  }

  const types = async (path: string) => {
    await page.goto(path)
    return (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(
      (text) => [JSON.parse(text)].flat().map((node: { '@type': string }) => node['@type']),
    )
  }
  expect(await types('/?still')).toEqual(expect.arrayContaining(['Organization', 'WebSite']))
  expect(await types('/contact?still')).toContain('LocalBusiness')
  expect(await types('/services/facilities?still')).toEqual(
    expect.arrayContaining(['Service', 'BreadcrumbList']),
  )

  await page.goto('/about?still')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/about$/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /\/api\/og\?kind=pages/,
  )
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  )
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
})
