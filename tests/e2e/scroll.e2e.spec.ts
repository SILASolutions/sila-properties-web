import { devices, expect, type Page, test } from '@playwright/test'

/**
 * M3 acceptance: snap per section in Chromium, WebKit and Firefox (the scroll-* projects).
 * The scroll demo exposes the computed stops as window.__silaSnap.
 */

type Stop = { top: number; end: number }

const stops = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __silaSnap: { stops(): Stop[] } }).__silaSnap.stops() as Stop[],
  )
const animating = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { __silaSnap?: { animating(): boolean } }).__silaSnap?.animating() ??
      false,
  )
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY))

/** Waits until no snap is running and the page has been still for a moment. */
async function settled(page: Page) {
  await expect.poll(() => animating(page), { timeout: 5000 }).toBe(false)
  let last = await scrollY(page)
  for (;;) {
    await page.waitForTimeout(250)
    const now = await scrollY(page)
    if (now === last && !(await animating(page))) return now
    last = now
  }
}

/** Runs an input that should move the page, waits for the move to start, then to settle. */
async function move(page: Page, input: () => Promise<unknown>) {
  const before = await scrollY(page)
  await input()
  await expect.poll(() => scrollY(page), { timeout: 3000 }).not.toBe(before)
  return settled(page)
}

/** Positions are fractional; the browser rounds scroll positions. */
const near = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected), `${actual} ≈ ${expected}`).toBeLessThanOrEqual(1)

async function open(page: Page, query = 'motion=full') {
  await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
  const response = await page.goto(`/_kitchen-sink/scroll?${query}`)
  test.skip(
    response?.status() === 404,
    'This build has no kitchen sink (build with KITCHEN_SINK=1).',
  )
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' })
  const viewport = page.viewportSize()!
  await page.mouse.move(viewport.width / 2, viewport.height / 2)
  if (query === 'still') return
  // The snap controller registers itself after hydration, in its own effect; a slower page
  // (WebKit, a busy dev server) can be hydrated a moment before it's there.
  await page.waitForFunction(() => '__silaSnap' in window)
  await expect.poll(async () => (await stops(page)).length).toBeGreaterThan(5)
  await settled(page)
}

/**
 * A Mac trackpad flick at 60 events per second: a short ramp, then a long exponential inertia
 * tail. Dispatched inside the page so the cadence is real (round trips from the test would
 * stretch it).
 */
const trackpadFlick = (page: Page, sign = 1) =>
  page.evaluate(async (s) => {
    const target = document.elementFromPoint(innerWidth / 2, innerHeight / 2) ?? document.body
    const deltas = [4, 12, 30, 52, 70]
    for (let d = 70; d > 1; d *= 0.93) deltas.push(d)
    for (const d of deltas) {
      target.dispatchEvent(
        new WheelEvent('wheel', { deltaY: s * d, bubbles: true, cancelable: true }),
      )
      await new Promise((resolve) => setTimeout(resolve, 16))
    }
  }, sign)

test.describe('desktop 1440×900', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('one wheel notch moves exactly one section', async ({ page }) => {
    await open(page)
    const list = await stops(page)
    near(await move(page, () => page.mouse.wheel(0, 100)), list[1]!.top)
    near(await move(page, () => page.mouse.wheel(0, 100)), list[2]!.top)
    near(await move(page, () => page.mouse.wheel(0, -100)), list[1]!.top)
  })

  test('a trackpad flick, inertia tail and all, moves exactly one section', async ({ page }) => {
    await open(page)
    const list = await stops(page)
    await trackpadFlick(page)
    near(await settled(page), list[1]!.top)
    await page.waitForTimeout(400)
    await trackpadFlick(page, -1)
    near(await settled(page), 0)
  })

  test('the keyboard steps through sections', async ({ page }) => {
    await open(page)
    const list = await stops(page)
    near(await move(page, () => page.keyboard.press('PageDown')), list[1]!.top)
    near(await move(page, () => page.keyboard.press('ArrowDown')), list[2]!.top)
    near(await move(page, () => page.keyboard.press('Shift+Space')), list[1]!.top)
    near(await move(page, () => page.keyboard.press('End')), list.at(-1)!.end)
    near(await move(page, () => page.keyboard.press('Home')), 0)
  })

  test('the horizontal story steps panel by panel, then releases to vertical snapping', async ({
    page,
  }) => {
    await open(page)
    const story = await page.evaluate(() => {
      const r = document.querySelector('[data-story]')!.getBoundingClientRect()
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY }
    })
    const list = await stops(page)
    const steps = list.filter((s) => s.top > story.top && s.top < story.bottom - 899)
    expect(steps.length).toBeGreaterThanOrEqual(8)
    const trackX = () =>
      page.evaluate(() =>
        Math.round(
          -new DOMMatrix(getComputedStyle(document.querySelector('.track')!).transform).m41,
        ),
      )
    for (const step of steps) {
      near(await move(page, () => page.mouse.wheel(0, 100)), step.top)
      // The track moves sideways by exactly the distance scrolled into the story.
      near(await trackX(), step.top - story.top)
    }
    // One more gesture leaves the story: the next section's top meets the top of the screen.
    await move(page, () => page.mouse.wheel(0, 100))
    near(await page.evaluate(() => document.getElementById('who')!.getBoundingClientRect().top), 0)
  })

  test('a tall section scrolls inside, then the next gesture at its edge moves on', async ({
    page,
  }) => {
    await open(page)
    const list = await stops(page)
    const tallIndex = list.findIndex((s) => s.end - s.top > 200)
    expect(tallIndex).toBeGreaterThan(0)
    const tall = list[tallIndex]!
    await page.evaluate((y) => window.scrollTo(0, y), tall.top)
    await settled(page)
    const inside = await move(page, () => page.mouse.wheel(0, 100))
    expect(inside).toBeGreaterThan(tall.top + 50)
    expect(inside).toBeLessThan(tall.end)
    // One continuous gesture scrolls to the bottom edge, and no further.
    for (let y = inside; y < tall.end + 200; y += 100) {
      await page.mouse.wheel(0, 100)
      await page.waitForTimeout(60)
    }
    near(await settled(page), tall.end)
    // After a pause, a new gesture moves to the next stop.
    await page.waitForTimeout(400)
    near(await move(page, () => page.mouse.wheel(0, 100)), list[tallIndex + 1]!.top)
  })

  test('a snap names the section it lands on for screen readers, without moving focus', async ({
    page,
  }) => {
    await open(page)
    const live = page.locator('[aria-live="polite"][aria-atomic="true"]')
    await move(page, () => page.keyboard.press('PageDown'))
    await move(page, () => page.keyboard.press('PageDown'))
    // The third story panel’s heading.
    await expect(live).toHaveText(/WE ARE CREATING\s+THE PLACES\./)
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
  })

  test('never rests part-way through a section after an outside scroll', async ({ page }) => {
    await open(page)
    const list = await stops(page)
    // As if dragged with the scrollbar to between two story steps.
    await page.evaluate((y) => window.scrollTo(0, y), list[1]!.top + 300)
    const y = await settled(page)
    const atRest = list.some((s) => y >= s.top - 1 && y <= s.end + 1)
    expect(atRest, `${y} rests on a stop`).toBe(true)
  })

  test('an anchor link snaps to the section that holds its target', async ({ page }) => {
    await open(page)
    const who = await page.evaluate(
      () => document.getElementById('who')!.getBoundingClientRect().top + window.scrollY,
    )
    await page.evaluate((y) => window.scrollTo(0, y), who)
    await settled(page)
    await move(page, () => page.getByRole('link', { name: 'Jump to the enquiry band' }).click())
    near(await page.evaluate(() => document.getElementById('cta')!.getBoundingClientRect().top), 0)
    expect(await page.evaluate(() => window.location.hash)).toBe('#cta')
  })

  test('the off tier scrolls natively, with CSS snapping at proximity', async ({ page }) => {
    await open(page, 'still')
    const snapType = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollSnapType,
    )
    // 'y proximity'; browsers may drop 'proximity', the default.
    expect(snapType).toMatch(/^y( proximity)?$/)
    // Native scrolling into the long story section: it rests where the wheel left it.
    await page.mouse.wheel(0, 1500)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(500)
    expect(await animating(page)).toBe(false)
  })
})

// The phone's size, touch and user agent; each project keeps its own browser engine.
const { defaultBrowserType: _engine, ...iPhone } = devices['iPhone 13']!

test.describe('phone', () => {
  test.use(iPhone)

  // ADR-0017: a phone's own momentum scrolling, with the browser's gentle section snapping; the
  // snap scroller stands aside on touch screens, and the story stacks.
  test('a phone scrolls natively, snapping gently between sections; the story stacks', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'firefox', 'Firefox has no mobile emulation in Playwright.')
    await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
    const response = await page.goto('/_kitchen-sink/scroll?motion=full')
    test.skip(
      response?.status() === 404,
      'This build has no kitchen sink (build with KITCHEN_SINK=1).',
    )
    await page.waitForSelector('html[data-hydrated]', { state: 'attached' })
    const touch = await page.evaluate(
      () => window.matchMedia('(hover: none) and (pointer: coarse)').matches,
    )
    test.skip(!touch, 'This engine doesn’t emulate a touch-only screen here.')
    await expect(page.locator('html')).toHaveClass(/snap-native/)
    expect(await page.evaluate(() => '__silaSnap' in window)).toBe(false)
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType),
    ).toMatch(/^y/)
    expect(
      await page.evaluate(() => getComputedStyle(document.querySelector('.track')!).display),
    ).toBe('block')
  })
})
