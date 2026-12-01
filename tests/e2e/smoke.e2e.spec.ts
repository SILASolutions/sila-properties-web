import { expect, test } from '@playwright/test'

test('the English home page loads at the root', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('main')).toBeAttached()
})

test('the retired Hindi addresses lead to the English pages (ADR-0017)', async ({ page }) => {
  await page.goto('/hi/about')
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('the admin panel loads', async ({ page }) => {
  const response = await page.goto('/admin')
  expect(response?.ok()).toBe(true)
  // A fresh database shows "create first user"; otherwise the login form. The admin redirects in
  // the browser once its scripts load, which takes longer while other tests compile pages.
  await expect(page).toHaveURL(/\/admin\/(create-first-user|login)/, { timeout: 30_000 })
  await expect(page.locator('form').first()).toBeVisible({ timeout: 30_000 })
})
