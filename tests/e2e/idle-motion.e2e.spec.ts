import { type CDPSession, expect, type Page, test } from '@playwright/test'

/**
 * sila-web ADR-0020: the effects leave the main thread free. This design has no looping effects
 * (its section entrance plays once; the engine's twinkles and pattern fields are off, ADR-0003),
 * so a page standing still does no style work and runs nothing on the shared loop. Counts, not
 * timings, so the checks hold on a busy machine. Chromium only: they read the browser's counters.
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

type LoopStats = { subscribers: number; running: boolean; frames: number }
const loop = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __silaMotion: { loopStats(): LoopStats } }).__silaMotion.loopStats(),
  )

for (const path of ['/', '/about']) {
  test(`${path} standing still does no style work and runs nothing on the loop`, async ({
    page,
  }) => {
    await open(page, path)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    // The pointer stays off the page and the page doesn't scroll: nothing should move.
    expect(await stylePasses(cdp, page)).toBeLessThan(IDLE_PASSES)
    expect((await loop(page)).running).toBe(false)
    // No canvas is drawn while it stands still.
    const calls = () =>
      page.evaluate(() => (window as unknown as { __canvasCalls: { n: number } }).__canvasCalls.n)
    const before = await calls()
    await page.waitForTimeout(1000)
    expect(await calls()).toBe(before)
  })
}
