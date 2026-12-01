import { expect, test } from '@playwright/test'

/**
 * M6: the seeded site (pnpm seed). Every reference page, plus the two legal pages, answers from
 * the CMS with its blocks, one h1 and no errors; the home page ends on its story on desktop.
 */
const PATHS = [
  '/',
  '/about',
  '/services',
  '/services/facilities',
  '/services/advisory',
  '/services/equipment',
  '/services/food',
  '/approach',
  '/people',
  '/clients',
  '/contact',
  '/privacy',
  '/terms',
]

for (const path of PATHS) {
  test(`${path} renders from the CMS`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    const response = await page.goto(`${path}?still`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('main#main > section').first()).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    expect(errors).toEqual([])
  })
}

test('the home page ends on its story on desktop, and shows the footer on phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?still')
  await expect(page.getByRole('contentinfo')).toBeHidden()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole('contentinfo')).toBeVisible()
  // The enquiry band follows the stacked story on phones only.
  await expect(page.locator('section.show-m', { hasText: 'READY TO MOVE FURTHER?' })).toBeVisible()
})

test('the header links to the seeded pages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/about?still')
  await expect(page.locator('header.nav a[href="/about"]').first()).toBeAttached()
  await expect(page.locator('header.nav a[href="/services/facilities"]').first()).toBeAttached()
})
