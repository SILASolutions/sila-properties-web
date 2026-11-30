import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

/**
 * ADR-0016: the section markers stand in for the browser's scrollbar and lead to each resting
 * place; the page always comes to rest on one; the home story fills a wide screen at every
 * resting place, with the nav readable on whatever ground is under each of its parts.
 */
test.describe.configure({ timeout: 180_000 })

type Stop = { top: number; end: number }
type Snap = { stops(): Stop[]; index(): number; animating(): boolean }
const stops = (page: Page) =>
  page.evaluate(() => (window as unknown as { __silaSnap: Snap }).__silaSnap.stops())
const index = (page: Page) =>
  page.evaluate(() => (window as unknown as { __silaSnap: Snap }).__silaSnap.index())
const animating = (page: Page) =>
  page.evaluate(() => (window as unknown as { __silaSnap: Snap }).__silaSnap.animating())
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY))

async function settled(page: Page) {
  await expect.poll(() => animating(page), { timeout: 8000 }).toBe(false)
  let last = await scrollY(page)
  for (;;) {
    await page.waitForTimeout(300)
    const now = await scrollY(page)
    if (now === last && !(await animating(page))) return now
    last = now
  }
}

/** The home page with motion on, as a returning visitor (no first-visit preloader). */
async function openHome(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
  await page.goto('/?motion=full')
  await page.waitForFunction(() => '__silaSnap' in window)
  await expect.poll(async () => (await stops(page)).length).toBeGreaterThan(5)
  await expect(page.locator('.spy button').first()).toBeVisible()
  await settled(page)
}

test('the markers replace the scrollbar, one per resting place, and lead to each', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openHome(page)
  expect(await page.evaluate(() => document.documentElement.classList.contains('snap-on'))).toBe(
    true,
  )
  expect(await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth)).toBe(
    0,
  )

  const markers = page.locator('.spy button')
  await expect(markers).toHaveCount((await stops(page)).length)
  await expect(markers.first()).toHaveAttribute('aria-current', 'step')
  for (const name of await markers.allInnerTexts()) expect(name.trim()).not.toBe('')

  await markers.nth(3).click()
  await settled(page)
  expect(await index(page)).toBe(3)
  expect(await scrollY(page)).toBe(Math.round((await stops(page))[3]!.top))
  await expect(markers.nth(3)).toHaveAttribute('aria-current', 'step')
  await expect(markers.first()).not.toHaveAttribute('aria-current', 'step')

  // A marker names its section beside it, on hover.
  await markers.nth(1).hover()
  await expect
    .poll(() =>
      markers
        .nth(1)
        .locator('.spy-n')
        .evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe('1')

  expect(
    await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .include('.spy')
      .analyze()
      .then(({ violations }) => violations.map((violation) => violation.id)),
  ).toEqual([])
})

test('the page comes to rest on a resting place, even when a press never ends', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openHome(page)
  const list = await stops(page)
  // A press on the browser's own scrollbar sends no pointerup; the page moves, then stops.
  await page.evaluate(() => {
    window.dispatchEvent(new PointerEvent('pointerdown'))
    window.scrollBy(0, 300)
  })
  const rest = await settled(page)
  const onAStop = list.some((stop) => rest >= stop.top - 1 && rest <= stop.end + 1)
  expect(onAStop, `${rest} rests on a stop`).toBe(true)
})

test('the story fills a wide screen at each resting place, and the nav reads on every ground', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1000 })
  await openHome(page)
  const list = await stops(page)
  for (let i = 0; i < list.length; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), list[i]!.top)
    await settled(page)
    await page.waitForTimeout(400)
    const report = await page.evaluate(() => {
      const panelAt = (x: number) =>
        document.elementsFromPoint(x, window.innerHeight / 2).find((el) => el.matches('.pn'))
          ?.className ?? null
      const lum = (rgb: string) => {
        const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).map(Number).map((c) => {
          const s = c / 255
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      }
      const ground = (x: number) => {
        let el = document
          .elementsFromPoint(x, 34)
          .find((candidate) => !candidate.closest('header.nav, .spy'))
        while (el) {
          const color = getComputedStyle(el).backgroundColor
          if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') return color
          el = el.parentElement ?? undefined
        }
        return getComputedStyle(document.body).backgroundColor
      }
      const contrast = (x: string, y: string) => {
        const [a, b] = [lum(x), lum(y)]
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      }
      const parts = [
        ...document.querySelectorAll<HTMLElement>('header.nav :is(.home, .links > a, .dd-btn)'),
      ].filter((part) => part.getBoundingClientRect().width > 0)
      const unreadable = parts
        .filter((part) => {
          const rect = part.getBoundingClientRect()
          const under = ground(rect.left + rect.width / 2)
          const style = getComputedStyle(part)
          // The button has its own fill: that fill must stand out from the ground under it.
          if (part.matches('.cta')) return contrast(style.backgroundColor, under) < 3
          return contrast(style.color, under) < 3
        })
        .map((part) => part.textContent?.trim() || part.className)
      return { left: panelAt(1), right: panelAt(window.innerWidth - 2), unreadable }
    })
    if (report.left?.includes('pn')) {
      expect(report.right, `stop ${i}: one panel fills the screen`).toBe(report.left)
    }
    expect(report.unreadable, `stop ${i}: nav parts on their ground`).toEqual([])
  }
})

test.describe('phones', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  // ADR-0017: a phone scrolls natively, so the snap scroller and its markers stand aside.
  test('phones scroll natively: no markers there', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
    await page.goto('/?motion=full')
    // Set once the page has hydrated.
    await expect(page.locator('html')).toHaveClass(/snap-native/, { timeout: 60_000 })
    await expect(page.locator('.spy')).toHaveCount(0)
  })
})
