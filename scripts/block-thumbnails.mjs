// pnpm thumbnails: shoots each block's first sample in the blocks kitchen sink for the admin's
// block picker. The block's sample on its own ground (the kitchen sink marks it data-own-theme)
// alone on the page: the top 1920×1280 of the frame (FRAME, default 1920; sila-web 1440) shrunk to
// 480×320, the 3:2 the picker shows.
// Needs a running dev server: BASE_URL (default http://localhost:3000). ONLY=a,b shoots just those
// block types (e.g. ONLY=careersApply,jobsList).
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

const base = process.env.BASE_URL || 'http://localhost:3000'
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null
const out = new URL('../public/block-thumbnails/', import.meta.url)
const WIDTH = Number(process.env.FRAME || 1920)
const HEIGHT = (WIDTH * 2) / 3

const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 480 / WIDTH,
})
await page.goto(`${base}/_kitchen-sink/blocks?still`, {
  waitUntil: 'networkidle',
  timeout: 180_000,
})
await page.waitForTimeout(1500)
// The dev server's overlay badge isn't part of the page.
await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
await mkdir(out, { recursive: true })

const samples = await page.$$eval('[data-block-sample]', (els) =>
  els.map((el) => ({
    name: el.getAttribute('data-block-sample'),
    type: el.getAttribute('data-block-type'),
  })),
)
const done = new Set()
for (const { name, type } of samples) {
  if (!type || done.has(type) || (only && !only.has(type))) continue
  done.add(type)
  // Only this sample on its own ground stays on the page (no heading, no other blocks).
  await page.evaluate((current) => {
    for (const sample of document.querySelectorAll('[data-block-sample]')) {
      const isCurrent = sample.getAttribute('data-block-sample') === current
      sample.style.display = isCurrent ? '' : 'none'
      if (!isCurrent) continue
      for (const child of sample.children) {
        child.style.display = child.hasAttribute('data-own-theme') ? '' : 'none'
      }
    }
    window.scrollTo(0, 0)
  }, name)
  await page.waitForTimeout(400)
  const box = await page.locator(`[data-block-sample="${name}"] [data-own-theme]`).boundingBox()
  if (!box) continue
  await page.screenshot({
    path: fileURLToPath(new URL(`${type}.jpg`, out)),
    type: 'jpeg',
    quality: 70,
    fullPage: true,
    clip: { x: 0, y: Math.max(0, box.y), width: WIDTH, height: HEIGHT },
  })
  console.log(`${type} ← ${name}`)
}
await browser.close()
