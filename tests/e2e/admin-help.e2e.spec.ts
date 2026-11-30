import { expect, test } from '@playwright/test'

import type { User } from '@/payload-types'

import { localPayload } from './payload'

/**
 * The admin made friendlier (ADR-0023): a new editor is shown round once, Help explains the
 * screen beside it with pictures, the help centre holds every guide, and a page's sections say
 * what they are. This browser is new to the admin: none of the tours the other specs' storage
 * state marks seen.
 */
test.describe.configure({ mode: 'serial', timeout: 240_000 })
test.use({ storageState: { cookies: [], origins: [] } })

const RUN = Date.now().toString(36)
const PASSWORD = `Help-${RUN}-pass!`
let editor: User
let about: number | string

test.beforeAll(async () => {
  const cms = await localPayload()
  editor = await cms.create({
    collection: 'users',
    data: {
      name: `Neha ${RUN}`,
      email: `help-${RUN}@test.local`,
      password: PASSWORD,
      roles: ['editor'],
    },
    context: { keepRoles: true },
  })
  const { docs } = await cms.find({
    collection: 'pages',
    where: { slug: { equals: 'about' } },
    depth: 0,
    limit: 1,
  })
  expect(docs[0], 'the About page (pnpm seed)').toBeTruthy()
  about = docs[0]!.id
})

test.afterAll(async () => {
  const cms = await localPayload()
  await cms.delete({ collection: 'users', id: editor.id }).catch(() => {})
})

test.beforeEach(async ({ page }) => {
  const login = await page.request.post('/api/users/login', {
    data: { email: editor.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
})

test('a new editor is shown round the dashboard, once', async ({ page }) => {
  await page.goto('/admin')
  const tour = page.getByRole('dialog', { name: 'Welcome to the SILA admin' })
  await expect(tour).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('dialog', { name: 'Your role' })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  // The part a step is about is outlined: the editor's quick actions.
  await expect(page.getByRole('dialog', { name: 'Start here' })).toBeVisible()
  await expect(page.getByText(/change a page, write an insight/)).toBeVisible()
  await page.getByRole('button', { name: 'Skip the tour' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // Seen: kept on the account, so it doesn't start again, here or on another computer.
  await expect
    .poll(async () => {
      const cms = await localPayload()
      const stored = await cms.findByID({ collection: 'users', id: editor.id, depth: 0 })
      return stored.toursSeen
    })
    .toEqual(['dashboard'])
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(
    page.getByRole('heading', { name: /^Good (morning|afternoon|evening)/ }),
  ).toBeVisible()
  await page.waitForTimeout(2500)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('the dashboard says what the role does, and offers what it does most', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.getByText(/You can change the website’s words and pictures/)).toBeVisible({
    timeout: 60_000,
  })
  const actions = page.locator('[data-tour="quick-actions"]')
  await expect(actions.getByRole('link', { name: /Change a page/ })).toHaveAttribute(
    'href',
    '/admin/collections/pages',
  )
  // An editor isn't offered the review queue, and every part they can open says what it's for.
  await expect(actions.getByText('Review waiting changes')).toHaveCount(0)
  await expect(
    page.locator('[data-tour="admin-map"]').getByText(/Every number on the site/),
  ).toBeVisible()
})

test('a page’s sections say what they are', async ({ page }) => {
  const cms = await localPayload()
  await cms.update({
    collection: 'users',
    id: editor.id,
    data: { toursSeen: ['dashboard', 'editing'] },
  })
  await page.goto(`/admin/collections/pages/${about}`)
  await expect(page.locator('#layout-row-1')).toContainText('Who we are', { timeout: 60_000 })
  await expect(page.locator('#layout-row-6')).toContainText('Enquiry form')
  // The design settings wait under "Advanced", folded.
  await page.locator('#layout-row-1 .collapsible__toggle').first().click()
  await expect(page.locator('#layout-row-1').getByText('Advanced: design settings')).toBeVisible()
  await expect(page.locator('#layout-row-1').getByText('Space above', { exact: true })).toBeHidden()
})

test('Help shows the guide to the screen beside it, with its pictures', async ({ page }) => {
  await page.goto(`/admin/collections/pages/${about}`)
  await page.locator('[data-tour="help-button"]').click({ timeout: 60_000 })
  const panel = page.getByRole('complementary', { name: 'Help' })
  await expect(panel).toBeVisible()
  await panel.getByRole('button', { name: /Change a page in the form/ }).click()
  await expect(panel.getByRole('heading', { name: 'Change a page in the form' })).toBeVisible()
  const picture = panel.locator('img[src="/admin-help/page-sections.png"]')
  await picture.scrollIntoViewIfNeeded()
  await expect
    .poll(() => picture.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  // Search finds a guide by what it says.
  await panel.getByRole('button', { name: '← All help' }).click()
  await panel.getByRole('searchbox').fill('focal point')
  await expect(panel.getByRole('button', { name: /Add and look after pictures/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
})

test('the help centre holds every guide the role can use', async ({ page }) => {
  await page.goto('/admin/help')
  await expect(page.getByRole('heading', { name: 'Help centre', level: 1 })).toBeVisible({
    timeout: 60_000,
  })
  const guides = page.getByRole('navigation', { name: 'Guides' })
  await expect(guides.getByRole('link', { name: 'Finding your way around' })).toBeVisible()
  await expect(guides.getByRole('link', { name: 'Post a job' })).toHaveCount(0)
  await guides.getByRole('link', { name: 'Make a new page' }).click()
  await expect(page.getByRole('heading', { name: 'Make a new page', level: 2 })).toBeVisible()
})
