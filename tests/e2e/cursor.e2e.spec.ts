import { expect, type Page, test } from '@playwright/test'

/**
 * ADR-0018: the cursor lens on plain grounds and the home hero's grid, the photo mosaic opening
 * around the cursor, the section markers fading at rest, and a page change raising the new
 * page's headline as the veil lifts. Timing-sensitive, so these run with the motion project on
 * an idle server.
 */
test.describe.configure({ timeout: 120_000 })
test.use({ viewport: { width: 1440, height: 900 } })

/** The home page as a returning visitor (no first-visit preloader), in a motion tier. */
async function openHome(page: Page, query = 'motion=full') {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
  await page.goto(`/?${query}`)
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion-ready'))
  // The snap scroller has measured its resting places.
  await page.waitForFunction(
    () =>
      ((window as unknown as { __silaSnap?: { stops(): unknown[] } }).__silaSnap?.stops().length ??
        0) > 5,
  )
  return errors
}

/** Painted pixels in a canvas, sampled. */
const painted = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((c: HTMLCanvasElement) => {
      // A lens that has faded frees its canvas.
      if (!c.width || !c.height) return 0
      const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
      let n = 0
      for (let i = 3; i < data.length; i += 4 * 13) if (data[i]! > 0) n++
      return n
    })

/** Moves the mouse to a point in a few steps, as a hand would. */
const glide = async (page: Page, x: number, y: number) => page.mouse.move(x, y, { steps: 8 })

test('the cursor lens gathers squares under a mouse, and leaves the ground clear at rest', async ({
  page,
}) => {
  const errors = await openHome(page)
  const lens = '.hc-hero canvas.lens'
  await expect(page.locator(lens)).toHaveCount(1)
  expect(await painted(page, lens)).toBe(0)

  // An empty part of the hero's sites grid.
  await glide(page, 260, 260)
  await glide(page, 320, 320)
  await expect.poll(() => painted(page, lens)).toBeGreaterThan(0)

  // Onto the nav, which is outside the hero: the lens fades away and frees its canvas.
  await glide(page, 720, 20)
  await expect.poll(() => painted(page, lens), { timeout: 5000 }).toBe(0)
  await expect
    .poll(() => page.locator(lens).evaluate((c: HTMLCanvasElement) => c.width * c.height))
    .toBe(0)
  expect(errors).toEqual([])
})

test('the lens is for the full tier only', async ({ page }) => {
  await openHome(page, 'motion=lite')
  await glide(page, 260, 260)
  await glide(page, 320, 320)
  await page.waitForTimeout(600)
  // Never sized, never drawn.
  expect(
    await page.locator('.hc-hero canvas.lens').evaluate((c: HTMLCanvasElement) => c.width),
  ).toBe(300)
})

test('the photo mosaic opens up around the cursor and closes after it', async ({ page }) => {
  await openHome(page)
  // The story's image panel is the second resting place.
  await page.locator('.spy button').nth(1).click()
  const mosaic = page.locator('.p2 .tm.live')
  await expect(mosaic).toHaveCount(1, { timeout: 10_000 })

  const opened = () =>
    page
      .locator('.p2 .tm i')
      .evaluateAll(
        (tiles) =>
          tiles.filter((t) => Number((t as HTMLElement).style.getPropertyValue('--g')) > 0).length,
      )
  // Clear of the inset photo, which sits over the mosaic's left half.
  await glide(page, 1060, 420)
  await glide(page, 1100, 460)
  await expect.poll(opened).toBeGreaterThan(0)
  await glide(page, 720, 20)
  await expect.poll(opened).toBe(0)
})

test('the section markers fade at rest and come back while the page moves', async ({ page }) => {
  await openHome(page)
  const spy = page.locator('.spy')
  const opacity = () => spy.evaluate((el) => getComputedStyle(el).opacity)
  await expect(spy).toHaveAttribute('data-resting', '', { timeout: 8000 })
  await expect.poll(opacity).toBe('0')

  await glide(page, 720, 450)
  await page.mouse.wheel(0, 120)
  await expect(spy).not.toHaveAttribute('data-resting')
  await expect(spy).toHaveAttribute('data-resting', '', { timeout: 8000 })

  // Pointing at them brings them back…
  await spy.locator('button').first().hover()
  await expect.poll(opacity).toBe('1')
  await glide(page, 720, 450)
  await expect.poll(opacity).toBe('0')

  // …and so does reaching one with the keyboard.
  await spy.locator('button').first().focus()
  await page.keyboard.press('Tab')
  await expect(spy.locator('button').nth(1)).toBeFocused()
  await expect.poll(opacity).toBe('1')
})

test('a page change raises the new page’s headline as the veil lifts', async ({ page }) => {
  await openHome(page)
  const root = page.locator('html')
  await page.locator('header a[href="/about"]').first().click()
  // Under the full cover, headlines drop below their line masks…
  await expect(root).toHaveClass(/\bpre\b/, { timeout: 5000 })
  await expect(page).toHaveURL(/\/about$/)
  // …then rise into place on the new page.
  await expect(root).not.toHaveClass(/\bpre\b/, { timeout: 5000 })
  await expect
    .poll(
      () =>
        page
          .locator('h1 .line > span')
          .first()
          .evaluate((el) => getComputedStyle(el).transform),
      {
        timeout: 5000,
      },
    )
    .toBe('none')
})
