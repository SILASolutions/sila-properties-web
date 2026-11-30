import { expect, type Page as Browser, test } from '@playwright/test'
import type { Payload } from 'payload'

import type { Page, User } from '../../src/payload-types'
import { localPayload } from './payload'
import { fromTheSite } from './from-the-site'

/**
 * M4 acceptance in the running app: an editor submits a draft for review, a publisher finds it
 * on the dashboard and schedules it, the cron job publishes it and the site shows it, a footer
 * change reaches every page, and unknown paths get the 404 page. Users and the page are created
 * through the local API and removed afterwards.
 */
// The admin is the heaviest client app; while the other specs compile and load pages alongside,
// its first render and hydration can take most of a minute on the dev server.
test.describe.configure({ mode: 'serial', timeout: 90_000 })
// Admins schedule in India time; the typed time below is read in the browser's time zone.
const TIME_ZONE = 'Asia/Kolkata'
test.use({ timezoneId: TIME_ZONE, locale: 'en-US' })

const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const TITLE = `E2E workflow ${RUN}`
const SLUG = `e2e-workflow-${RUN}`

let cms: Payload
let editor: User
let publisher: User
let doc: Page
let scheduledAt: Date

async function makeUser(role: 'editor' | 'publisher') {
  return cms.create({
    collection: 'users',
    data: {
      name: `E2E ${role}`,
      email: `e2e-${role}-${RUN}@test.local`,
      password: PASSWORD,
      roles: [role],
    },
    context: { keepRoles: true },
  })
}

async function signIn(page: Browser, user: User) {
  const response = await page.request.post('/api/users/login', {
    data: { email: user.email, password: PASSWORD },
  })
  expect(response.ok()).toBe(true)
}

/** The picker's typed format, "MMM d, yyy h:mm a", e.g. "Nov 5, 2026 7:52 PM". */
function pickerText(date: Date) {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...options }).format(date)
  return `${part({ month: 'short', day: 'numeric', year: 'numeric' })} ${part({ hour: 'numeric', minute: '2-digit' })}`
}

test.beforeAll(async () => {
  // Starting Payload in this worker takes a while when the other e2e tests run alongside.
  test.setTimeout(120_000)
  cms = await localPayload()
  editor = await makeUser('editor')
  publisher = await makeUser('publisher')
  doc = await cms.create({
    collection: 'pages',
    data: { title: TITLE, slug: SLUG },
    draft: true,
    user: editor,
    overrideAccess: false,
  })
})

test.afterAll(async () => {
  if (!cms) return
  if (doc) await cms.delete({ collection: 'pages', id: doc.id }).catch(() => {})
  await cms
    .delete({
      collection: 'payload-jobs',
      where: { 'input.to': { contains: `-${RUN}@test.local` } },
    })
    .catch(() => {})
  for (const user of [editor, publisher]) {
    if (user) await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
  }
})

test('an editor submits a draft for review from the admin, and can’t publish', async ({ page }) => {
  await signIn(page, editor)
  await page.goto(`/admin/collections/pages/${doc.id}`)
  const submit = page.getByRole('button', { name: 'Submit for review' })
  await expect(submit).toBeEnabled()
  // Payload hides publishing from users the access rules refuse it to.
  await expect(page.getByRole('button', { name: 'Publish changes' })).toHaveCount(0)

  // The server-rendered button can be clicked before React has hydrated it; click until it acts.
  // After the save, the admin refreshes the view; under load the development server sometimes
  // fails that refresh (ADR-0008, open for M13), so a reload shows what was saved.
  test.setTimeout(150_000)
  const waiting = page.getByRole('button', { name: 'Waiting for review' })
  await expect(async () => {
    if (await submit.isVisible()) await submit.click({ timeout: 1_000 })
    try {
      await expect(waiting).toBeDisabled({ timeout: 5_000 })
    } catch (error) {
      await page.reload().catch(() => {})
      throw error
    }
  }).toPass({ timeout: 120_000 })
  const stored = await cms.findByID({ collection: 'pages', id: doc.id, draft: true })
  expect(stored.reviewStatus).toBe('pending')
  expect(stored._status).toBe('draft')
})

test('the publisher finds it on the dashboard and schedules it', async ({ page }) => {
  await signIn(page, publisher)
  await page.goto('/admin')
  const waiting = page.locator('section', {
    has: page.getByRole('heading', { name: /^Waiting for review/ }),
  })
  await waiting.getByRole('link', { name: TITLE }).click()
  await expect(page).toHaveURL(new RegExp(`/admin/collections/pages/${doc.id}`))
  // The link navigates in the browser: the address changes at once, and the edit view follows
  // when the server has rendered it, which takes a while with the other specs running alongside.
  await expect(page.getByRole('button', { name: 'Publish changes' })).toBeVisible({
    timeout: 30_000,
  })
  await expect(page.getByRole('button', { name: 'Submit for review' })).toHaveCount(0)
  await expect(page.getByText('Not live yet. To schedule it, choose “Publish”')).toBeVisible()

  // The start of the minute after next: still ahead when the form is saved.
  scheduledAt = new Date(Math.ceil((Date.now() + 60_000) / 60_000) * 60_000)
  // The chevron beside "Publish changes" opens its menu (once hydrated; see above).
  const chevron = page
    .locator('.btn--withPopup', { has: page.locator('#action-save') })
    .locator('.popup-button')
  await expect(async () => {
    await chevron.click({ timeout: 1_000 })
    await expect(page.locator('#schedule-publish')).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 60_000 })
  await page.locator('#schedule-publish').click()
  // Payload preselects Unpublish for a page that has never been live; a publisher picks Publish.
  await page.locator('.schedule-publish__type label', { hasText: /^Publish$/ }).click()
  await page.locator('#time input').fill(pickerText(scheduledAt))
  await page.locator('#time input').press('Enter')
  await page.locator('#scheduled-publish-save').click()
  // Saving waits on the jobs queue; slower while the other specs load pages alongside.
  await expect(page.getByText('Scheduled successfully.')).toBeVisible({ timeout: 30_000 })
})

test('the cron job publishes it at that minute, and the site shows it within 60s', async ({
  request,
}) => {
  test.setTimeout(4 * 60_000)
  expect((await request.get(`/${SLUG}`)).status()).toBe(404)
  await expect
    // A dropped connection (the dev server under load) counts as "not live yet": keep polling.
    .poll(async () => (await request.get(`/${SLUG}`).catch(() => null))?.status() ?? 0, {
      timeout: scheduledAt.getTime() - Date.now() + 90_000,
      intervals: [2_000],
    })
    .toBe(200)
  expect(Date.now() - scheduledAt.getTime()).toBeLessThan(60_000)
  const live = await cms.findByID({ collection: 'pages', id: doc.id, draft: false })
  expect(live._status).toBe('published')
  expect(live.reviewStatus).toBe('none')
})

test('a footer address change shows on every page after publish, with no redeploy', async ({
  page,
  baseURL,
}) => {
  const before = await cms.findGlobal({ slug: 'footer', depth: 0 })
  const address = `E2E address ${RUN}`
  await signIn(page, publisher)
  const publish = (office: typeof before.office) =>
    page.request.post('/api/globals/footer', {
      data: { office, _status: 'published' },
      headers: fromTheSite(baseURL),
    })
  expect((await publish({ ...before.office, address })).ok()).toBe(true)
  try {
    // The home page ends on its story on desktop (no footer there), so About stands in for it.
    for (const path of ['/about', `/${SLUG}`, `/no-such-page-${RUN}`]) {
      await page.goto(path)
      await expect(page.getByRole('contentinfo')).toContainText(address)
    }
  } finally {
    await publish(before.office)
  }
})

test('an unknown path answers 404 with the words from UI Strings', async ({ page }) => {
  const strings = await cms.findGlobal({ slug: 'ui-strings', locale: 'en' })
  const response = await page.goto(`/no-such-page-${RUN}`)
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(strings.notFound.title)
  await expect(page.locator('nav').first()).toBeVisible()
})

test('pages stay static: the home page and a 404 render in production without errors', async ({
  request,
}) => {
  // The 404 boundary renders with every page; reading the request there once broke them all.
  expect((await request.get('/')).status()).toBe(200)
  expect((await request.get(`/no-such-page-${RUN}`)).status()).toBe(404)
})
