import { expect, type Page, test } from '@playwright/test'

/**
 * ADR-0021: a sideways page runs its sections left to right on laptops and desktops, one step a
 * screen, then steps down to the footer; phones, touch screens and reduced motion keep it
 * stacked. Every page does but home, whose story already runs sideways, and the policies. In
 * Chromium, WebKit and Firefox (the scroll-* projects).
 */
test.describe.configure({ timeout: 120_000 })

/** The seeded pages that run sideways, and those that don't (src/seed/pages). */
const SIDEWAYS = [
  '/about',
  '/services',
  '/services/facilities',
  '/services/advisory',
  '/services/equipment',
  '/services/food',
  '/approach',
  '/people',
  '/clients',
  '/careers',
  '/insights',
  '/projects',
  '/contact',
]
const STACKED = ['/', '/privacy', '/terms']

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

/** How far the first track has moved to the left, in px. */
const along = (page: Page) =>
  page
    .locator('.sideways .track')
    .first()
    .evaluate((track) => Math.round(0 - new DOMMatrix(getComputedStyle(track).transform).m41))

/** The first track's sections, as laid out: whether they run in a row, and their left edges. */
const layout = (page: Page) =>
  page
    .locator('.sideways .track')
    .first()
    .evaluate((track) => ({
      display: getComputedStyle(track).display,
      lefts: [...track.children].map((section) => (section as HTMLElement).offsetLeft),
    }))

async function open(page: Page, query = 'motion=full', path = '/about') {
  await page.addInitScript(() => sessionStorage.setItem('sila-preloaded', '1'))
  await page.goto(`${path}?${query}`)
  // The app has started (the motion tier is applied), on every tier.
  await expect(page.locator('html')).toHaveAttribute('data-motion-ready', /.*/, { timeout: 60_000 })
}

/**
 * The sections whose content runs below the bottom of the screen, by how far, in px. Measured
 * as laid out, in the site's fonts: the reveals' transforms, which move things a little until
 * they come into view, are set aside, and what's hidden (a closed list) left out.
 */
const cutOff = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready
    const still = document.createElement('style')
    still.textContent = '.rv, .rv * { transform: none !important; transition: none !important; }'
    document.head.append(still)
    const cut: string[] = []
    for (const section of document.querySelectorAll('main .sideways .track > *')) {
      const bottom = section.getBoundingClientRect().bottom
      let by = 0
      for (const el of section.querySelectorAll('*')) {
        const rect = el.getBoundingClientRect()
        if (!rect.width || !rect.height || getComputedStyle(el).visibility === 'hidden') continue
        by = Math.max(by, rect.bottom - bottom)
      }
      const name = section.querySelector('h1, h2, .lbl')?.textContent?.trim().slice(0, 30)
      if (by > 1) cut.push(`${name ?? section.className}: ${Math.round(by)}px`)
    }
    still.remove()
    return cut
  })

test.describe('on a laptop', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('every page runs sideways but home and the policies', async ({ page }) => {
    test.setTimeout(300_000)
    for (const path of SIDEWAYS) {
      await open(page, 'motion=full', path)
      expect((await layout(page)).display, path).toBe('flex')
    }
    for (const path of STACKED) {
      await open(page, 'motion=full', path)
      await expect(page.locator('.hwrap.sideways'), path).toHaveCount(0)
    }
  })

  test('About runs left to right, a screen a step, then down to the footer', async ({ page }) => {
    await open(page)
    await page.waitForFunction(() => '__silaSnap' in window)
    const { display, lefts } = await layout(page)
    expect(display).toBe('flex')
    expect(lefts.length).toBeGreaterThan(1)
    await page.mouse.move(640, 400)
    await settled(page)
    expect(await along(page)).toBe(0)

    // One wheel flick: the next section slides in from the right, whole.
    await page.mouse.wheel(0, 120)
    await expect.poll(() => along(page)).toBeGreaterThan(0)
    await settled(page)
    expect(await along(page)).toBe(lefts[1])

    // The arrow keys step sideways too.
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => along(page)).toBeGreaterThan(lefts[1]!)
    await settled(page)
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => along(page)).toBe(lefts[1])
    await settled(page)

    // End: past the last section, the footer.
    await page.keyboard.press('End')
    await settled(page)
    await expect(page.locator('footer')).toBeInViewport()
  })

  test('the timeline runs down the page between the sideways runs, its year rolling on', async ({
    page,
  }) => {
    await open(page)
    await page.waitForFunction(() => '__silaSnap' in window)
    await settled(page)
    await expect(page.locator('main > .hwrap.sideways')).toHaveCount(2)
    await expect(page.locator('.track .tlx')).toHaveCount(0)
    const middle = async (selector: string) => {
      const box = await page.locator(selector).first().boundingBox()
      const height = page.viewportSize()!.height
      return !!box && box.y < height / 2 && box.y + box.height > height / 2
    }
    const active = () =>
      page.locator('.tll li.act').evaluate((li) => [...li.parentElement!.children].indexOf(li))

    // Along the first run, then down into the timeline.
    for (let i = 0; i < 12 && !(await middle('.tlx')); i++) {
      await page.keyboard.press('PageDown')
      await settled(page)
    }
    expect(await middle('.tlx')).toBe(true)

    // Down through it: the page scrolls and the year rolls on.
    const first = await active()
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press('PageDown')
      await settled(page)
    }
    expect(await active()).toBeGreaterThan(first)

    // Past it, the next run goes sideways again: the leaders.
    for (let i = 0; i < 12 && !(await middle('.lsl')); i++) {
      await page.keyboard.press('PageDown')
      await settled(page)
    }
    await expect(page.locator('.lsl .leaders')).toBeInViewport()
  })

  test('a wheel over a form steps the page, rather than nudging it', async ({ page }) => {
    await open(page)
    await page.waitForFunction(() => '__silaSnap' in window)
    const stops = await page.evaluate(() =>
      (window as unknown as { __silaSnap: { stops(): { top: number }[] } }).__silaSnap
        .stops()
        .map((stop) => stop.top),
    )
    // The enquiry form's stop: the last but the footer's.
    const form = stops.at(-2)!
    await page.evaluate((y) => window.scrollTo(0, y), form)
    await settled(page)
    const box = (await page.locator('.track form').last().boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.wheel(0, -120)
    await expect.poll(() => scrollY(page)).toBeLessThan(form)
    expect(await settled(page)).toBe(stops.at(-3))
  })

  test('a wide section steps from column to column, none cut at the left', async ({ page }) => {
    // The clients' portfolio, over two screens wide: a section narrower than that steps from its
    // start to its end, which shows its last columns whole at the right.
    await open(page, 'motion=full', '/clients')
    await page.waitForFunction(() => '__silaSnap' in window)
    await settled(page)
    const list = page.locator('.track .cl').first()
    const sectionLeft = () =>
      list.evaluate((el) => el.closest('section')!.getBoundingClientRect().left)
    // Step along to the portfolio's section, then once into it.
    for (let i = 0; i < 8 && Math.abs(await sectionLeft()) > 1; i++) {
      await page.keyboard.press('ArrowRight')
      await settled(page)
    }
    expect(Math.abs(await sectionLeft())).toBeLessThan(1)
    await page.keyboard.press('ArrowRight')
    await settled(page)
    const { margin, first } = await list.evaluate((el) => {
      const section = el.closest('section')!
      const lefts = [...el.querySelectorAll('.clr')]
        .map((group) => group.getBoundingClientRect())
        .filter((rect) => rect.right > 0)
        .map((rect) => rect.left)
      return {
        margin: parseFloat(getComputedStyle(section).paddingLeft),
        first: Math.min(...lefts),
      }
    })
    // The step starts at the column the screen's edge cut, at the page's margin.
    expect(Math.abs(first - margin)).toBeLessThan(2)
  })

  test('filtering the projects shortens the way along', async ({ page }) => {
    await open(page, 'motion=full', '/projects')
    await page.waitForFunction(() => '__silaSnap' in window)
    await settled(page)
    await page.keyboard.press('ArrowRight')
    await settled(page)
    const length = () => page.evaluate(() => document.documentElement.scrollHeight)
    const before = await length()
    await page.getByRole('button', { name: /^City/ }).click()
    await page.getByRole('option', { name: 'Bengaluru' }).click()
    await expect(page.locator('.pgi:not([hidden])')).not.toHaveCount(0)
    // Fewer cards, a shorter track: no empty steps at its end.
    await expect.poll(length).toBeLessThan(before)
    // Moving on from the filter, which keeps the keys while it has the focus.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.keyboard.press('End')
    await settled(page)
    await expect(page.locator('footer')).toBeInViewport()
  })

  test('tabbing to the enquiry form brings its section into view', async ({ page }) => {
    await open(page)
    await page.waitForFunction(() => '__silaSnap' in window)
    await settled(page)
    const name = page.locator('.enq input').first()
    await expect(name).not.toBeInViewport()
    await name.focus()
    await settled(page)
    await expect(name).toBeInViewport()
  })

  test('with reduced motion, About stays stacked', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    expect((await layout(page)).display).toBe('block')
  })
})

test.describe('in a short laptop window', () => {
  // A 15-inch laptop at 150%, less the browser's bars: the frame shrinks to fit the height.
  test.use({ viewport: { width: 1280, height: 609 } })

  test('no section runs off the bottom of the screen', async ({ page }) => {
    test.setTimeout(300_000)
    for (const path of SIDEWAYS) {
      await open(page, 'motion=full', path)
      expect(await cutOff(page), path).toEqual([])
    }
  })

  test('a filter low on the screen opens its list upward, where it fits', async ({ page }) => {
    await open(page, 'motion=full', '/careers')
    await page.waitForFunction(() => '__silaSnap' in window)
    const type = page.getByRole('button', { name: /^Type/ })
    await type.focus()
    await settled(page)
    await type.click()
    const list = page.getByRole('listbox', { name: /^Type/ })
    await expect(list).toBeVisible()
    const box = (await list.boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height)
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('About stays stacked and scrolls down', async ({ page }) => {
    await open(page)
    const { display, lefts } = await layout(page)
    expect(display).toBe('block')
    expect(new Set(lefts)).toEqual(new Set([0]))
  })
})
