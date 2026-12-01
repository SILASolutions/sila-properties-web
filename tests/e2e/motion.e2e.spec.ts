import { expect, type Page, test } from '@playwright/test'

import { summariseHeap } from './heap'

/**
 * M2 acceptance (ADR-0003): motion tiers, the section entrance, the slider, the fixed nav, the
 * engine effects this design keeps off, off-screen work and memory.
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

test.use({ viewport: { width: 1920, height: 1080 } })

/** The first child of the section holding `inner`: what the section entrance moves. */
const sectionContent = (page: Page, inner: string) =>
  page.locator(`section.rv:has(${inner}) > *`).first()
const style = (page: Page, inner: string) =>
  sectionContent(page, inner).evaluate((el) => {
    const cs = getComputedStyle(el)
    return { opacity: cs.opacity, transform: cs.transform }
  })

test('off tier (?still) shows final states with no animation', async ({ page }) => {
  const errors = await open(page, 'still')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-tier', 'off')
  await expect(root).toHaveClass(/\bstill\b/)
  await expect(root).not.toHaveClass(/\bpreload\b/)
  // Content far below the fold is already in its final state.
  const lastRow = page.locator('.row.rv').last()
  expect(await lastRow.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  expect(await style(page, '.sl.gallery')).toEqual({ opacity: '1', transform: 'none' })
  // Nothing runs on the loop.
  await page.waitForTimeout(500)
  expect((await loop(page)).subscribers).toBe(0)
  expect(errors).toEqual([])
})

test('full tier: each section fades in and rises 56 as it comes into view', async ({ page }) => {
  await open(page, 'motion=full')
  await expect(page.locator('html')).toHaveAttribute('data-tier', 'full')
  // Below the fold, the section's content waits 56 frame px down (56px in the 1920 frame).
  expect(await style(page, '.sl.gallery')).toEqual({
    opacity: '0',
    transform: 'matrix(1, 0, 0, 1, 0, 56)',
  })
  await page.locator('.sl.gallery').scrollIntoViewIfNeeded()
  await expect(page.locator('section.rv:has(.sl.gallery)')).toHaveClass(/\bin\b/)
  await expect.poll(() => style(page, '.sl.gallery')).toEqual({ opacity: '1', transform: 'none' })
  // Element reveals inside it don't move a second time.
  const row = page.locator('.row.rv').last()
  expect(await row.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  await row.scrollIntoViewIfNeeded()
  await expect.poll(() => row.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
})

test('the engine effects the design does not show stay off', async ({ page }) => {
  // A first visit on the full tier: no preloader (Site Settings switches it off, ADR-0003).
  const errors = await open(page, 'motion=full', { fresh: true })
  await expect(page.locator('html')).not.toHaveClass(/\bpreload\b/)
  await expect(page.locator('#pre')).toBeHidden()
  // No live pattern fields: nothing subscribes to the loop with one on screen (once the
  // one-second frame-rate probe has finished).
  await page.waitForTimeout(2200)
  await scrollTo(page, '[data-ks="field-hero"]', 0)
  await page.waitForTimeout(500)
  expect((await loop(page)).subscribers).toBe(0)
  // No page veil: a navigation paints nothing.
  const veil = page.locator('#veil')
  const painted = () =>
    veil.evaluate((c: HTMLCanvasElement) => {
      const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
      let n = 0
      for (let i = 3; i < data.length; i += 4 * 97) if (data[i]! > 0) n++
      return n
    })
  await page.getByRole('link', { name: 'Veil: go to the home page' }).click()
  await page.waitForTimeout(300)
  expect(await painted()).toBe(0)
  await expect(page).toHaveURL(/\/$/)
  expect(errors).toEqual([])
})

test('the slider moves one slide per arrow, and the nav stays in view', async ({ page }) => {
  await open(page, 'motion=full')
  const gallery = page.locator('.sl.gallery')
  await gallery.scrollIntoViewIfNeeded()
  await expect(gallery.locator('.sl-count')).toHaveText('01 / 06')
  await gallery.getByRole('button', { name: 'Next image' }).click()
  await expect(gallery.locator('.sl-count')).toHaveText('02 / 06')
  // One step is a 1240 slide and its 40 gap, in whole pixels.
  await expect(gallery.locator('.sl-track')).toHaveAttribute('style', /translateX\(-1280px\)/)
  // The track holds no GPU layer at rest (sila-web ADR-0026).
  await page.waitForTimeout(1000)
  expect(await gallery.locator('.sl-track').evaluate((el) => getComputedStyle(el).willChange)).toBe(
    'auto',
  )
})

test('the nav stays in view while the page scrolls down', async ({ page }) => {
  // A seeded page with the site's own fixed nav (the kitchen sink only shows samples of it).
  await page.goto('/about?motion=full')
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion-ready'))
  await page.mouse.wheel(0, 2400)
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
  const nav = page.locator('header.nav')
  await expect(nav).not.toHaveClass(/\bhide\b/)
  expect(await nav.evaluate((el) => el.getBoundingClientRect().top)).toBe(0)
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
    await expect(page.locator('main#main > section').first()).toBeAttached({ timeout: 30_000 })
    await page.goBack()
    await expect(page.locator('.sl.gallery')).toBeAttached({ timeout: 30_000 })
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
