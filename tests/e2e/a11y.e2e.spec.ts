import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

/**
 * M11 acceptance, accessibility (BLUEPRINT §10: WCAG 2.2 AA; ADR-0010). axe on every route of
 * this site at both frames (1920 and 390), on the cookie banner, and on the kitchen sink's
 * blocks in all three themes; then the keyboard through the skip link, the nav's Portfolio
 * dropdown, the phone menu, the enquiry form's select, the team's slider and the Portfolio's
 * tabs, with a visible focus at each step.
 */
test.describe.configure({ timeout: 180_000 })

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * The one accepted exception (sila-web ADR-0003 §1, kept here): small Fired Clay index numerals,
 * hidden from screen readers as decoration. Only those hidden ones are skipped.
 */
const DECORATIVE_NUMERALS = [
  '.ix[aria-hidden="true"]',
  '.nl .n[aria-hidden="true"]',
  '.it .n[aria-hidden="true"]',
  '.cyc .sqb[aria-hidden="true"]',
]

/** The colour of a form field's rule once it holds the focus (Deep Burgundy, the design's). */
const BURGUNDY = 'rgb(46, 2, 0)'
const ROUTES = [
  '/',
  '/about',
  '/people',
  '/portfolio',
  '/projects/30-little-gibbs',
  '/projects/inner-circle',
  '/projects/shubham',
  '/projects/sila-tower',
  '/projects/nine-kemps-corner',
  '/projects/the-collective',
  '/careers',
  '/send-your-cv',
  '/contact',
  '/thank-you',
  '/search?q=inner',
  '/privacy',
  '/terms',
  '/disclaimer',
  '/no-such-page',
]

const still = (route: string) => `${route}${route.includes('?') ? '&' : '?'}still`

async function violations(page: Page, include?: string) {
  const builder = new AxeBuilder({ page }).withTags(TAGS)
  for (const selector of DECORATIVE_NUMERALS) builder.exclude(selector)
  if (include) builder.include(include)
  const { violations: found } = await builder.analyze()
  return found.map(
    (violation) =>
      `${violation.id}: ${violation.nodes
        .slice(0, 3)
        .map((node) => node.target.join(' '))
        .join(' | ')}`,
  )
}

/** The focused element draws the design's Fired Clay focus outline. */
async function expectFocusVisible(page: Page) {
  const outline = await page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null
    if (!element || element === document.body) return 'none'
    const style = getComputedStyle(element)
    return style.outlineStyle === 'none' && style.boxShadow === 'none' ? 'none' : 'shown'
  })
  expect(outline).toBe('shown')
}

for (const [width, height] of [
  [1920, 1080],
  [390, 844],
] as const) {
  test(`axe finds nothing on any route at ${width}`, async ({ page }) => {
    test.setTimeout(900_000)
    await page.setViewportSize({ width, height })
    const found: string[] = []
    for (const route of ROUTES) {
      await page.goto(still(route))
      // Every stylesheet and font in place: colours are read as drawn.
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => document.fonts.ready)
      found.push(...(await violations(page)).map((line) => `${route}: ${line}`))
    }
    expect(found).toEqual([])
  })
}

test.describe('the cookie banner', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('passes axe, closed and with its settings open', async ({ page }) => {
    await page.goto(still('/about'))
    const banner = page.getByRole('region', { name: 'Cookies' })
    await expect(banner).toBeVisible()
    expect(await violations(page, '.cb')).toEqual([])
    await banner.getByRole('button', { name: 'Cookie settings' }).click()
    await expect(banner.getByRole('checkbox', { name: 'Analytics' })).toBeVisible()
    expect(await violations(page, '.cb')).toEqual([])
  })
})

test('the kitchen sink’s blocks pass axe in all three themes', async ({ page }) => {
  test.skip(Boolean(process.env.PREVIEW_URL), 'The kitchen sink is development only.')
  test.setTimeout(600_000)
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.goto('/_kitchen-sink/blocks?still', { timeout: 180_000 })
  // Each block shows three times, once per theme, so ids repeat by design on this page alone.
  const found = (await violations(page)).filter((line) => !line.startsWith('duplicate-id'))
  expect(found).toEqual([])
})

test.describe('the keyboard', () => {
  test('the skip link takes the keyboard past the nav, into the page', async ({ page }) => {
    await page.goto(still('/about'))
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await expectFocusVisible(page)
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('main')))).toBe(true)
  })

  test('the nav’s dropdown opens, is walked and closes from the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto(still('/about'))
    const portfolio = page.locator('header.nav').getByRole('button', { name: /^Portfolio/ })
    await portfolio.focus()
    await expectFocusVisible(page)
    await page.keyboard.press('Enter')
    await expect(portfolio).toHaveAttribute('aria-expanded', 'true')
    const panel = page.getByRole('region', { name: 'Portfolio' })
    await page.keyboard.press('Tab')
    expect(await panel.evaluate((element) => element.contains(document.activeElement))).toBe(true)
    await expectFocusVisible(page)
    await page.keyboard.press('Escape')
    await expect(portfolio).toHaveAttribute('aria-expanded', 'false')
    await expect(portfolio).toBeFocused()
  })

  test('the phone menu keeps the keyboard inside, and Escape returns it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(still('/about'))
    const menu = page.getByRole('button', { name: 'Menu' })
    await menu.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect
      .poll(() => dialog.evaluate((element) => element.contains(document.activeElement)))
      .toBe(true)
    // Round the dialog and back: the focus never leaves it.
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(
        true,
      )
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(menu).toBeFocused()
  })

  test('the enquiry form’s select is chosen from the keyboard', async ({ page }) => {
    await page.goto(still('/contact'))
    const form = page.locator('form.qf')
    const select = form.getByRole('button', { name: /^I am a/ })
    // A field shows the focus as the design does: its rule turns Deep Burgundy.
    const field = select.locator('..')
    await expect(field).not.toHaveCSS('border-bottom-color', BURGUNDY)
    await select.focus()
    await expect(field).toHaveCSS('border-bottom-color', BURGUNDY)
    await page.keyboard.press('ArrowDown')
    await expect(select).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(select).toHaveAttribute('aria-expanded', 'false')
    await expect(select).toBeFocused()
    await expect(form.locator('input[name="iAm"]')).not.toHaveValue('')
  })

  test('the team’s slider moves with the arrow keys', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto(still('/people'))
    const slider = page.locator('.sl').first()
    const window = slider.locator('.sl-win')
    await window.focus()
    await expectFocusVisible(page)
    const count = slider.locator('.sl-count')
    const before = await count.textContent()
    await page.keyboard.press('ArrowRight')
    await expect(count).not.toHaveText(before ?? '')
  })

  test('the Portfolio’s tabs are chosen from the keyboard', async ({ page }) => {
    await page.goto(still('/portfolio'))
    const tab = page
      .getByRole('group', { name: 'Filter the portfolio' })
      .getByRole('button', { name: /^Second Homes/ })
    await tab.focus()
    await expectFocusVisible(page)
    await page.keyboard.press('Enter')
    await expect(tab).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(/category=second-homes/)
  })
})
