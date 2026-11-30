import { type CDPSession, expect, type Page, test } from '@playwright/test'

/**
 * ADR-0020: the effects leave the main thread free. The twinkling squares play as Web Animations
 * and only near the screen, so a page standing still does no style work; the hero's pattern field
 * redraws only the squares that change. Counts (style passes, draw calls), not timings, so the
 * checks hold on a busy machine. Chromium only: they read the browser's own counters.
 */
test.describe.configure({ timeout: 120_000 })
test.use({ viewport: { width: 1280, height: 800 } })

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    sessionStorage.setItem('sila-preloaded', '1')
    // Counts the canvas calls the effects make.
    const calls = { n: 0 }
    const proto = CanvasRenderingContext2D.prototype
    const fill = proto.fillRect
    const clear = proto.clearRect
    proto.fillRect = function (...args) {
      calls.n++
      return fill.apply(this, args)
    }
    proto.clearRect = function (...args) {
      calls.n++
      return clear.apply(this, args)
    }
    ;(window as unknown as { __canvasCalls: typeof calls }).__canvasCalls = calls
  })
  await page.goto(`${path}?motion=full`)
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion-ready'))
  // The opening effects (the headline rising, the section markers fading) have played out.
  await page.waitForTimeout(4000)
}

/**
 * The most style passes a second a page standing still may take. Twinkling squares left as CSS
 * animations, or ticking off screen, cost about 60 (one every frame).
 */
const IDLE_PASSES = 10

/** Style passes per second while nothing happens, over two seconds. */
async function stylePasses(cdp: CDPSession, page: Page) {
  const count = async () =>
    (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'RecalcStyleCount')!
      .value
  const before = await count()
  await page.waitForTimeout(2000)
  return ((await count()) - before) / 2
}

/** How the lit squares are animated: counts by kind and play state. */
const twinkles = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const kinds: Record<string, number> = {}
    for (const el of document.querySelectorAll(s)) {
      for (const animation of el.getAnimations()) {
        const kind = `${animation instanceof CSSAnimation ? 'css' : 'web'}:${animation.playState}`
        kinds[kind] = (kinds[kind] ?? 0) + 1
      }
    }
    return kinds
  }, selector)

test('the home page standing still does no style work, its squares still twinkling', async ({
  page,
}) => {
  await open(page, '/')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  const lit = await page.locator('.sg.desk b.l').count()
  expect(lit).toBeGreaterThan(20)
  await expect.poll(() => twinkles(page, '.sg.desk b.l')).toEqual({ 'web:running': lit })

  // The pointer stays off the page: nothing but the twinkle is moving.
  expect(await stylePasses(cdp, page)).toBeLessThan(IDLE_PASSES)
  const opacities = () =>
    page.$$eval('.sg.desk b.l', (els) => els.map((el) => getComputedStyle(el).opacity).join())
  const first = await opacities()
  await page.waitForTimeout(600)
  expect(await opacities()).not.toBe(first)
})

test('the project map twinkles only on screen, and stops while a city is picked', async ({
  page,
}) => {
  await open(page, '/projects')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  const squares = '.pgr.desk b.l'
  const lit = await page.locator(squares).count()
  expect(lit).toBeGreaterThan(5)

  // Below the first screen: paused, and no style work.
  await expect.poll(() => twinkles(page, squares)).toEqual({ 'web:paused': lit })
  expect(await stylePasses(cdp, page)).toBeLessThan(IDLE_PASSES)

  await page
    .locator('.pmap')
    .first()
    .evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await expect.poll(() => twinkles(page, squares)).toEqual({ 'web:running': lit })

  // A picked city holds the squares still (the page's CSS), and the twinkle comes back after.
  await page.locator('.pmc').first().dispatchEvent('click')
  await expect.poll(() => twinkles(page, squares)).toEqual({})
  await expect(page.locator(`${squares}:not(.on):not(.o)`).first()).toHaveCSS('opacity', '0.12')
  await page.locator('.pmc.on').first().dispatchEvent('click')
  await expect
    .poll(() => twinkles(page, squares), { timeout: 10_000 })
    .toEqual({
      'web:running': lit,
    })
})

test('the hero field redraws only the squares that change', async ({ page }) => {
  await open(page, '/about')
  const field = page.locator('canvas.field').first()
  await expect(field).toBeVisible()
  const { width, height } = (await field.boundingBox())!
  const squares = (Math.ceil(width / 11) + 1) * (Math.ceil(height / 11) + 1)
  const calls = () =>
    page.evaluate(() => (window as unknown as { __canvasCalls: { n: number } }).__canvasCalls.n)
  // The pointer stays away: the pattern only drifts.
  await page.waitForTimeout(1000)
  const before = await calls()
  await page.waitForTimeout(2000)
  const perSecond = ((await calls()) - before) / 2
  // Redrawing every square every frame would be squares × 60 calls a second.
  expect(perSecond).toBeGreaterThan(0)
  expect(perSecond).toBeLessThan((squares * 60) / 5)
})
