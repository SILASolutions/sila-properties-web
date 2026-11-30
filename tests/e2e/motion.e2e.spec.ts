import { expect, type Page, test } from '@playwright/test'

import { summariseHeap } from './heap'

/**
 * M2 acceptance: motion tiers, reveals, the preloader, the page veil, off-screen work and memory.
 * The kitchen sink exposes the shared loop's stats as window.__silaMotion in development.
 */

type LoopStats = { subscribers: number; running: boolean; frames: number }
const loop = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __silaMotion: { loopStats(): LoopStats } }).__silaMotion.loopStats(),
  )

/** Opens the kitchen sink in a tier; `fresh` keeps the first-visit preloader. */
async function open(page: Page, query: string, { fresh = false } = {}) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  if (!fresh) await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
  const response = await page.goto(`/_kitchen-sink?${query}`)
  test.skip(
    response?.status() === 404,
    'This build has no kitchen sink (build with KITCHEN_SINK=1).',
  )
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' })
  return errors
}

const scrollTo = (page: Page, selector: string, offset = -100) =>
  page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel as string)!
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + (off as number))
    },
    [selector, offset] as const,
  )

test.use({ viewport: { width: 1440, height: 900 } })

test('off tier (?still) shows final states with no animation', async ({ page }) => {
  const errors = await open(page, 'still')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-tier', 'off')
  await expect(root).toHaveClass(/\bstill\b/)
  await expect(root).not.toHaveClass(/\bpreload\b/)
  // Content far below the fold is already in its final state.
  const lastRow = page.locator('.row.rv').last()
  expect(await lastRow.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  await scrollTo(page, '.tm.imgb')
  await expect(page.locator('.tm.imgb')).toHaveClass(/\bin\b/)
  // Fields are drawn once; nothing runs on the loop.
  await scrollTo(page, '[data-ks="field-hero"]', 0)
  await page.waitForTimeout(500)
  expect((await loop(page)).subscribers).toBe(0)
  expect(errors).toEqual([])
})

test('full tier reveals content as it scrolls into view', async ({ page }) => {
  await open(page, 'motion=full')
  await expect(page.locator('html')).toHaveAttribute('data-tier', 'full')
  const row = page.locator('.row.rv').last()
  expect(await row.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  await row.scrollIntoViewIfNeeded()
  await expect(row).toHaveClass(/\bin\b/)
  await expect.poll(() => row.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
})

test('full tier animates only the canvases on screen, and stops when none are', async ({
  page,
}) => {
  await open(page, 'motion=full')
  // Let the one-second frame-rate probe finish.
  await page.waitForTimeout(2200)
  await scrollTo(page, '[data-ks="field-hero"]', 0)
  await expect.poll(async () => (await loop(page)).subscribers).toBeGreaterThan(0)
  expect((await loop(page)).running).toBe(true)

  // The labels-and-buttons bands hold no canvas: the loop must stop.
  await scrollTo(page, '[data-parity="buttons"]', 0)
  await expect.poll(async () => (await loop(page)).running).toBe(false)
  const before = (await loop(page)).frames
  await page.waitForTimeout(600)
  expect((await loop(page)).frames).toBe(before)
})

test('lite tier draws fields once and halves the mosaic tiles', async ({ page }) => {
  await open(page, 'motion=full')
  await scrollTo(page, '.tm.imgb')
  await expect(page.locator('.tm.imgb i').first()).toBeAttached()
  const fullTiles = await page.locator('.tm.imgb i').count()

  await open(page, 'motion=lite')
  await expect(page.locator('html')).toHaveAttribute('data-tier', 'lite')
  await expect(page.locator('html')).not.toHaveClass(/\bpreload\b/)
  await scrollTo(page, '[data-ks="field-hero"]', 0)
  await page.waitForTimeout(500)
  expect((await loop(page)).subscribers).toBe(0)
  await scrollTo(page, '.tm.imgb')
  await expect(page.locator('.tm.imgb i').first()).toBeAttached()
  const liteTiles = await page.locator('.tm.imgb i').count()
  expect(liteTiles / fullTiles).toBeGreaterThan(0.4)
  expect(liteTiles / fullTiles).toBeLessThan(0.6)
})

test('the preloader runs once per session on the full tier', async ({ page }) => {
  await open(page, 'motion=full', { fresh: true })
  const root = page.locator('html')
  await expect(page.locator('#pre')).toBeVisible()
  await expect(root).not.toHaveClass(/\bpreload\b/, { timeout: 6000 })
  await expect(page.locator('#pre')).toBeHidden()
  expect(await page.evaluate(() => sessionStorage.getItem('sila-preloaded'))).toBe('1')
  await page.reload()
  await expect(root).toHaveAttribute('data-tier', 'full')
  await expect(root).not.toHaveClass(/\bpreload\b/)
})

test('the page veil covers a navigation and lifts on the new page', async ({ page }) => {
  await open(page, 'motion=full')
  const veil = page.locator('#veil')
  // The veil canvas is transparent at rest: no painted pixels.
  const painted = () =>
    veil.evaluate((c: HTMLCanvasElement) => {
      const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
      let n = 0
      for (let i = 3; i < data.length; i += 4 * 97) if (data[i]! > 0) n++
      return n
    })
  expect(await painted()).toBe(0)
  await page.getByRole('link', { name: 'Veil: go to the home page' }).click()
  await expect.poll(painted, { timeout: 3000 }).toBeGreaterThan(0)
  await expect(page).toHaveURL(/\/$/)
  await expect.poll(painted, { timeout: 5000 }).toBe(0)
})

test('mounting and unmounting the kitchen sink 20 times keeps the heap stable', async ({
  page,
}) => {
  test.setTimeout(240_000)
  await open(page, 'motion=full')
  const cdp = await page.context().newCDPSession(page)
  // Each trip to the home page and back unmounts the kitchen sink and mounts it again.
  const cycle = async () => {
    await page.locator('[data-ks="to-home"]').click()
    await expect(page.locator('[data-story]')).toBeAttached({ timeout: 30_000 })
    await page.goBack()
    await expect(page.locator('[data-ks="field-hero"] canvas')).toBeAttached({ timeout: 30_000 })
    await page.waitForTimeout(150)
  }
  // Warm up the router cache and code before taking the baseline.
  for (let i = 0; i < 2; i++) await cycle()
  const before = await summariseHeap(cdp)
  for (let i = 0; i < 20; i++) await cycle()
  const after = await summariseHeap(cdp)
  const growth = after.liveBytes - before.liveBytes
  test.info().annotations.push({
    type: 'heap',
    description: `live ${(before.liveBytes / 1e6).toFixed(2)} → ${(after.liveBytes / 1e6).toFixed(2)} MB; detached elements ${before.detachedElements} → ${after.detachedElements}`,
  })
  // Unmounted pages must not stay reachable: detached DOM can't grow with the cycles. (The
  // previous page's SVG <use> marks may linger until the browser releases them; that's a
  // constant, not growth.)
  expect(after.detachedElements).toBeLessThanOrEqual(before.detachedElements)
  // Live objects (not compiled code) stay flat on a production build: under 1.5 MB over 20
  // cycles, most of it the browser's own bookkeeping (resource timing, DevTools network
  // records). The dev server keeps every navigation's server-component payload for its
  // debugging tools, so the budget only applies to production (PREVIEW_URL).
  if (process.env.PREVIEW_URL) expect(growth).toBeLessThan(1.5e6)
  // Every effect cleaned up: only what's on screen now is subscribed.
  await scrollTo(page, '[data-parity="buttons"]', 0)
  await expect.poll(async () => (await loop(page)).subscribers).toBe(0)
})
