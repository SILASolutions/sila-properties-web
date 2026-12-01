import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { expect, type Page, test } from '@playwright/test'
import sharp from 'sharp'

/**
 * M11 parity (ADR-0010): every designed page against reference/v7, section by section, at the
 * 1920 frame, with `?still`. The review page's own data (reference/index.html, `DATA.D`) says
 * where each section of a design export starts and how tall it is; each is compared with the
 * block (or blocks) that rebuild it. The exports leave the nav out, so ours is hidden.
 *
 * A comparison has two numbers: how much its height differs, and the share of pixels that differ
 * past a colour threshold once ours is scaled to the reference's size and both are halved (which
 * absorbs JPEG noise and anti-aliasing). Every comparison lands in test-results/parity (the
 * reference beside ours, and index.html with the numbers). The design's phone exports carry no
 * section data, so phones are approved on pictures.
 */

type RefSection = [name: string, image: number, top: number, height: number]
type Box = { top: number; height: number }

const REPORT = path.resolve('test-results/parity')
const FRAME = { width: 1920, height: 1080 }
/** Share of the height allowed to differ. */
const MAX_HEIGHT = 0.02
/** Share of pixels allowed to differ past the threshold. */
const MAX_DIFF = 0.08
/** A channel difference past this counts a pixel as different (0–255). */
const THRESHOLD = 40

/** reference/index.html's section data for the desktop exports. */
function referenceSections(): Record<string, RefSection[]> {
  const html = readFileSync('reference/index.html', 'utf8')
  const start = html.indexOf('{', html.indexOf('const DATA='))
  let depth = 0
  let end = start
  for (; end < html.length; end++) {
    if (html[end] === '{') depth++
    else if (html[end] === '}' && --depth === 0) break
  }
  return (JSON.parse(html.slice(start, end + 1)) as { D: Record<string, RefSection[]> }).D
}

/**
 * Each designed page, and how its reference sections pair with our blocks: [reference sections,
 * our blocks], in order; one each when not given. The footer is the last of each.
 */
const PAGES: { key: string; path: string; pairs?: [number, number][] }[] = [
  {
    key: 'home',
    path: '/',
    // The four project panels are one sticky block of four screens.
    pairs: [
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
      [4, 1],
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
    ],
  },
  {
    key: 'about',
    path: '/about',
    // "Our approach" is the split and its four stages, two blocks.
    pairs: [
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 2],
      [1, 1],
      [1, 1],
      [1, 1],
    ],
  },
  // The export draws the tabs with the hero; here they lead the grid's block.
  {
    key: 'portfolio',
    path: '/portfolio',
    pairs: [
      [2, 2],
      [1, 1],
      [1, 1],
    ],
  },
  { key: 'people', path: '/people' },
  { key: 'careers', path: '/careers' },
  { key: 'contact', path: '/contact' },
  // The sent state's export is the screen alone.
  { key: 'sent', path: '/thank-you', pairs: [[1, 1]] },
  { key: 'lg', path: '/projects/30-little-gibbs' },
  { key: 'ic', path: '/projects/inner-circle' },
  { key: 'sh', path: '/projects/shubham' },
  { key: 'tw', path: '/projects/sila-tower' },
  { key: 'nk', path: '/projects/nine-kemps-corner' },
  { key: 'tc', path: '/projects/the-collective' },
]

/**
 * Known differences, by "page/section index", with the allowance each needs and why (ADR-0005's
 * table, ADR-0010). Anything else must meet MAX_HEIGHT and MAX_DIFF.
 */
const PROJECTS = ['lg', 'ic', 'sh', 'tw', 'nk', 'tc']
const DEVIATIONS: Record<string, { height?: number; diff?: number; reason: string }> = {
  // Photographs: the layout is within MAX_HEIGHT; the pictures are not the design's.
  ...Object.fromEntries(
    PROJECTS.flatMap((page) => [
      [
        `${page}/0`,
        {
          diff: 0.7,
          reason: 'ADR-0005: the hero is the project’s render, not the design’s photograph.',
        },
      ],
      [
        `${page}/3`,
        {
          diff: 0.45,
          reason: 'The design’s export leaves the slides empty (its review page draws them live).',
        },
      ],
      [
        `${page}/5`,
        { diff: 0.25, reason: 'The next project’s photo is its render, not the design’s picture.' },
      ],
    ]),
  ),
  'home/0': { diff: 0.55, reason: 'ADR-0005: the hero photo is a render.' },
  'home/4': { diff: 0.7, reason: 'ADR-0005: the panels show the projects’ renders.' },
  'careers/0': {
    diff: 0.18,
    reason: 'The wide photo is cropped from the export at another scale.',
  },
  'people/2': {
    diff: 0.25,
    reason: 'Members without a portrait show the initials tile, where the design has photographs.',
  },
  // The design's template.
  'careers/3': {
    height: 0.26,
    reason:
      'ADR-0007: the design draws a role row as a template and a note; with no role open, the panel shows alone.',
  },
  // Open (ADR-0010): measured, to tighten block by block.
  'home/1': {
    height: 0.09,
    reason: 'Open: the design gives the figures 140 above and below, a step the spacing lacks.',
  },
  'home/2': { height: 0.05, diff: 0.09, reason: 'Open: the statement runs 41 taller.' },
  'home/3': { height: 0.03, reason: 'Open: the featured addresses run 12 taller.' },
  'home/5': { diff: 0.2, reason: 'Open: the photo strip runs 21 taller; its photos differ.' },
  'home/6': { height: 0.03, reason: 'Open: the founder’s quote runs 16 taller.' },
  'about/1': { height: 0.03, diff: 0.09, reason: 'Open: our story runs 18 taller.' },
  'about/2': { height: 0.03, reason: 'Open: the journey runs 60 taller.' },
  'about/5': { diff: 0.11, reason: 'Open: the approach runs 17 taller; its photo differs.' },
  'about/6': {
    height: 0.13,
    diff: 0.11,
    reason: 'Open: SILA Group’s figures sit closer under the heading than drawn (97 shorter).',
  },
  'people/1': {
    height: 0.05,
    diff: 0.2,
    reason: 'Open: the founders’ cards run 71 taller; the portraits are cut from the export.',
  },
  'people/3': { height: 0.07, reason: 'Open: the partners’ grid runs 95 taller.' },
  'people/4': { height: 0.05, reason: 'Open: “Work with us” runs 20 taller.' },
  'portfolio/0': {
    height: 0.03,
    diff: 0.15,
    reason: 'Open: the hero and grid run 56 shorter; the cards show renders.',
  },
}

async function boxesOf(page: Page): Promise<Box[]> {
  return page.evaluate(() => {
    const top = (element: Element) => {
      const r = element.getBoundingClientRect()
      return { top: Math.round(r.top + window.scrollY), height: Math.round(r.height) }
    }
    const sections = [...document.querySelectorAll('main section')].filter(
      (section) => !section.parentElement?.closest('main section'),
    )
    const footer = document.querySelector('footer')
    return [...sections.map(top), ...(footer ? [top(footer)] : [])]
  })
}

/** Reference sections stacked into one image (a group can span two exports). */
async function referenceCrop(key: string, sections: RefSection[]) {
  const parts = await Promise.all(
    sections.map(([, image, top, height]) =>
      sharp(path.resolve(`reference/v7/d-${key}-${image}.jpg`))
        .extract({ left: 0, top, width: FRAME.width, height })
        .png()
        .toBuffer(),
    ),
  )
  const height = sections.reduce((sum, [, , , h]) => sum + h, 0)
  let y = 0
  const composite = parts.map((input, i) => {
    const at = y
    y += sections[i]![3]
    return { input, top: at, left: 0 }
  })
  const image = await sharp({
    create: { width: FRAME.width, height, channels: 3, background: '#ffffff' },
  })
    .composite(composite)
    .png()
    .toBuffer()
  return { image, height }
}

/** The share of pixels that differ, at half size, once ours is scaled to the reference's. */
async function difference(reference: Buffer, ours: Buffer, height: number) {
  const size = { width: FRAME.width / 2, height: Math.max(1, Math.round(height / 2)) }
  const read = (input: Buffer) =>
    sharp(input)
      .resize({ ...size, fit: 'fill' })
      .removeAlpha()
      .raw()
      .toBuffer()
  const [a, b] = await Promise.all([read(reference), read(ours)])
  let differ = 0
  for (let i = 0; i < a.length; i += 3) {
    if (
      Math.max(
        Math.abs(a[i]! - b[i]!),
        Math.abs(a[i + 1]! - b[i + 1]!),
        Math.abs(a[i + 2]! - b[i + 2]!),
      ) > THRESHOLD
    )
      differ++
  }
  return differ / (a.length / 3)
}

type Row = {
  page: string
  index: number
  name: string
  height: number
  ref: number
  diff: number
  ok: boolean
  reason?: string
}

test.describe.configure({ timeout: 300_000 })
test.use({ viewport: FRAME })

test.beforeAll(() => mkdirSync(REPORT, { recursive: true }))

/** The report from every page's rows (a failed test restarts its worker, so each writes its own). */
function writeReport() {
  const rows = readdirSync(REPORT)
    .filter((file) => file.endsWith('.rows.json'))
    .flatMap((file) => JSON.parse(readFileSync(path.join(REPORT, file), 'utf8')) as Row[])
  const line = (row: Row) =>
    `<tr class="${row.ok ? 'ok' : 'no'}"><td>${row.page}/${row.index}</td><td>${row.name}</td><td>${row.ref} → ${row.height} (${(((row.height - row.ref) / row.ref) * 100).toFixed(1)}%)</td><td>${(row.diff * 100).toFixed(1)}%</td><td>${row.reason ?? ''}</td><td><a href="${row.page}-${row.index}.jpg">picture</a></td></tr>`
  writeFileSync(
    path.join(REPORT, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>Parity</title><style>body{font:14px system-ui;margin:24px}td{padding:4px 10px;border-bottom:1px solid #ddd}.no{background:#fde}</style><table><tr><th>section</th><th>name</th><th>height</th><th>pixels</th><th>allowance</th><th></th></tr>${rows.map(line).join('')}</table>`,
  )
}

const REFERENCE = referenceSections()

for (const { key, path: address, pairs } of PAGES) {
  test(`${key} (${address}) matches reference/v7 section by section`, async ({ page }) => {
    const sections = REFERENCE[key]!
    await page.goto(`${address}${address.includes('?') ? '&' : '?'}still`, {
      waitUntil: 'networkidle',
    })
    await page.addStyleTag({
      content: '.cb{display:none!important} .nav{visibility:hidden!important}',
    })
    await page.evaluate(() => document.fonts.ready)
    // Through the page once, so every lazy photo is in.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
        window.scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 80))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(800)
    const boxes = await boxesOf(page)
    const shot = await page.screenshot({ fullPage: true })

    const plan = pairs ?? sections.map(() => [1, 1] as [number, number])
    let r = 0
    let o = 0
    const failures: string[] = []
    const rows: Row[] = []
    for (const [index, [refCount, ourCount]] of plan.entries()) {
      const refs = sections.slice(r, r + refCount)
      const ours = boxes.slice(o, o + ourCount)
      r += refCount
      o += ourCount
      expect(refs.length, `${key}: reference section ${index}`).toBe(refCount)
      expect(ours.length, `${key}: our block ${index}`).toBe(ourCount)
      const top = ours[0]!.top
      const height = ours.at(-1)!.top + ours.at(-1)!.height - top
      const reference = await referenceCrop(key, refs)
      const crop = await sharp(shot)
        .extract({ left: 0, top, width: FRAME.width, height })
        .png()
        .toBuffer()
      const diff = await difference(reference.image, crop, reference.height)
      const allowance = DEVIATIONS[`${key}/${index}`]
      const heightOff = Math.abs(height - reference.height) / reference.height
      const ok =
        heightOff <= (allowance?.height ?? MAX_HEIGHT) && diff <= (allowance?.diff ?? MAX_DIFF)
      const name = refs.map(([n]) => n).join(' + ')
      rows.push({
        page: key,
        index,
        name,
        height,
        ref: reference.height,
        diff,
        ok,
        reason: allowance?.reason,
      })
      if (!ok)
        failures.push(
          `${key}/${index} ${name}: height ${reference.height} → ${height}, ${(diff * 100).toFixed(1)}% of pixels`,
        )
      // The reference beside ours, for the report.
      const scaled = await sharp(crop)
        .resize({ width: 960, height: Math.round(reference.height / 2), fit: 'fill' })
        .toBuffer()
      const half = await sharp(reference.image).resize({ width: 960 }).toBuffer()
      await sharp({
        create: {
          width: 1940,
          height: Math.round(reference.height / 2),
          channels: 3,
          background: '#c8b7a5',
        },
      })
        .composite([
          { input: half, left: 0, top: 0 },
          { input: scaled, left: 980, top: 0 },
        ])
        .jpeg({ quality: 70 })
        .toFile(path.join(REPORT, `${key}-${index}.jpg`))
    }
    writeFileSync(path.join(REPORT, `${key}.rows.json`), JSON.stringify(rows, null, 1))
    writeReport()
    expect(failures).toEqual([])
  })
}
