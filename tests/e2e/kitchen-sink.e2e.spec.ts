import { expect, type Page, test } from '@playwright/test'

/** The kitchen sink's top nav: the live one, placed over a dark band. */
const nav = (page: Page) => page.locator('[data-parity="nav"] header.nav')

async function open(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  // ?still: the chrome is tested without the preloader or the page veil in the way.
  const response = await page.goto('/_kitchen-sink?still')
  test.skip(
    response?.status() === 404,
    'This build has no kitchen sink (build with KITCHEN_SINK=1).',
  )
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' })
  return errors
}

test.describe('kitchen sink at 1440', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('renders without errors and draws the brand marks from their files', async ({ page }) => {
    const errors = await open(page)
    await expect(page.locator('footer.foot')).toBeVisible()
    // Each mark's file loads (the <use> reference resolves to a drawn shape).
    const box = await nav(page).locator('.home svg').boundingBox()
    expect(box?.width).toBe(160)
    expect(Math.round(box?.height ?? 0)).toBe(16)
    const brandFiles = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => new URL(entry.name).pathname)
        .filter((path) => path.startsWith('/brand/')),
    )
    expect(new Set(brandFiles)).toEqual(
      new Set([
        '/brand/wordmark-line.svg',
        '/brand/wordmark-stacked.svg',
        '/brand/mark-ifm.svg',
        '/brand/mark-adv.svg',
        '/brand/mark-mhe.svg',
        '/brand/mark-ffs.svg',
      ]),
    )
    expect(errors).toEqual([])
  })

  test('opens the services dropdown on hover and closes it after the pointer leaves', async ({
    page,
  }) => {
    await open(page)
    const button = nav(page).locator('.dd-btn')
    const panel = nav(page).locator('.drop')
    await button.hover()
    await expect(panel).toBeVisible()
    // The panel lines up 24px left of the button.
    const [b, p] = await Promise.all([button.boundingBox(), panel.boundingBox()])
    expect(Math.round(p!.x)).toBe(Math.round(Math.max(16, b!.x - 24)))
    // Moving from the button into the panel keeps it open.
    await panel.getByRole('link', { name: 'All services' }).hover()
    await expect(panel).toBeVisible()
    await page.mouse.move(200, 600)
    await expect(panel).toBeHidden()
  })

  test('keyboard: Enter opens the dropdown, Tab reaches its links, Escape returns focus', async ({
    page,
  }) => {
    await open(page)
    const button = nav(page).locator('.dd-btn')
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    // The panel follows its button in the tab order.
    await page.keyboard.press('Tab')
    await expect(nav(page).getByRole('link', { name: 'All services' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(
      nav(page).getByRole('link', { name: 'Integrated Facility Management' }),
    ).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toBeFocused()
  })
})

test.describe('kitchen sink at 390', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('the menu button opens the full-screen menu and Escape closes it', async ({ page }) => {
    await open(page)
    await expect(nav(page).locator('.links')).toBeHidden()
    const menuButton = nav(page).getByRole('button', { name: 'Menu' })
    await menuButton.click()
    const dialog = page.getByRole('dialog', { name: 'Menu' }).first()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(menuButton).toBeFocused()
  })
})
