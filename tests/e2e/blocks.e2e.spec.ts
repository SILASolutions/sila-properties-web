import { expect, test } from '@playwright/test'

/**
 * M5 acceptance: every block renders in the three themes at the 1440 and 390 frames, without
 * errors (the blocks kitchen sink shows each block's seed in each theme).
 */
for (const [frame, viewport] of [
  ['1440', { width: 1440, height: 900 }],
  ['390', { width: 390, height: 844 }],
] as const) {
  test(`every block renders in the three themes at ${frame}`, async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.setViewportSize(viewport)
    const response = await page.goto('/_kitchen-sink/blocks?still')
    expect(response?.status()).toBe(200)

    const samples = page.locator('[data-block-sample]')
    const count = await samples.count()
    expect(count).toBeGreaterThanOrEqual(38)
    for (let i = 0; i < count; i++) {
      const sample = samples.nth(i)
      const name = await sample.getAttribute('data-block-sample')
      for (const theme of ['cotton', 'ink', 'navy']) {
        const rendered = sample.locator(`[data-theme-sample="${theme}"] > *`)
        expect(await rendered.count(), `${name} in ${theme}`).toBeGreaterThan(0)
      }
    }
    expect(errors).toEqual([])
  })
}
