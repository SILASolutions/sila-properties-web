import { expect, test } from '@playwright/test'

import type { Page as PageDoc, User } from '@/payload-types'

import { localPayload } from './payload'

/**
 * The admin as editors meet it: the site's marks in place of Payload's, a link back to the
 * site, and live preview, which shows the page beside the form and the edit as it's typed.
 */
test.describe.configure({ timeout: 240_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `Admin-${RUN}-pass!`
let user: User
let draft: PageDoc

test.beforeAll(async () => {
  const cms = await localPayload()
  user = await cms.create({
    collection: 'users',
    data: {
      name: `Admin ${RUN}`,
      email: `admin-${RUN}@test.local`,
      password: PASSWORD,
      roles: ['publisher'],
    },
    context: { keepRoles: true },
  })
  draft = await cms.create({
    collection: 'pages',
    draft: true,
    data: {
      title: `Preview ${RUN}`,
      slug: `preview-${RUN}`,
      layout: [
        {
          blockType: 'heroField',
          label: 'Preview',
          title: `PREVIEW ${RUN}`,
          pattern: '0',
          section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' },
        },
      ],
    },
  })
})

test.afterAll(async () => {
  const cms = await localPayload()
  await cms.delete({ collection: 'pages', id: draft.id }).catch(() => {})
  await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
})

test('the admin wears the site’s marks, and links back to the site', async ({ page }) => {
  const cms = await localPayload()
  const { siteName } = await cms.findGlobal({ slug: 'site-settings' })
  await page.goto('/admin/login')
  await expect(page.getByRole('img', { name: siteName! })).toBeVisible({ timeout: 60_000 })
  await expect(page).toHaveTitle(/· Admin$/)

  const login = await page.request.post('/api/users/login', {
    data: { email: user.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
  await page.goto('/admin')
  const site = page.getByRole('link', { name: /View the site/ })
  await expect(site).toHaveAttribute('href', '/', { timeout: 60_000 })
  await expect(site).toHaveAttribute('target', '_blank')
})

test('live preview shows the page, and an edit as it’s typed', async ({ page }) => {
  const login = await page.request.post('/api/users/login', {
    data: { email: user.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
  await page.goto(`/admin/collections/pages/${draft.id}`)
  await page.getByRole('button', { name: 'Live Preview' }).click({ timeout: 60_000 })
  const preview = page.frameLocator('.live-preview-window iframe')
  await expect(preview.locator('h1')).toContainText(`PREVIEW ${RUN}`, { timeout: 60_000 })

  // The hero's title: autosave keeps the draft, and the preview refreshes with it.
  await page.getByRole('button', { name: 'Show All' }).first().click()
  await page.locator('textarea[name="layout.0.title"]').fill(`EDITED ${RUN}`)
  await expect(preview.locator('h1')).toContainText(`EDITED ${RUN}`, { timeout: 30_000 })
})
