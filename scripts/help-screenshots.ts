// pnpm help:screenshots: takes the pictures in the admin's guides (ADR-0023) from the real admin,
// one per step that has a `shot` (src/payload/admin-components/help/guides.ts), into
// public/admin-help. Each is taken as the role it shows, by an account made for the run and
// removed after it, whose tours are marked seen so none starts in a picture. The part a step is
// about is outlined in the brand's orange.
// Needs a running site: BASE_URL (default http://localhost:3001). ONLY=a,b takes just those.
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { type Browser, type BrowserContext, chromium, type Page } from '@playwright/test'
import { getPayload } from 'payload'

import type { Role } from '../src/payload/access/roles'
import { type Shot, SHOTS } from '../src/payload/admin-components/help/guides'

const base = process.env.BASE_URL || 'http://localhost:3001'
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null
const out = path.resolve('public/admin-help')
const VIEWPORT = { width: 1280, height: 800 }
const PASSWORD = `Help-shots-${Date.now().toString(36)}!`
const ALL_TOURS = ['dashboard', 'editing', 'visual', 'leads', 'applications']

/** The people in the pictures: a first name each, as the dashboard greets them. */
const PEOPLE: Record<Role, string> = {
  editor: 'Priya Editor',
  publisher: 'Rahul Publisher',
  hr: 'Anita HR',
  sales: 'Vikram Sales',
  superAdmin: 'Meera Admin',
}
const emailOf = (role: Role) => `zz-help-${role.toLowerCase()}@example.test`

const payload = await getPayload({ config })

async function makeAccounts() {
  for (const role of Object.keys(PEOPLE) as Role[]) {
    await payload.delete({ collection: 'users', where: { email: { equals: emailOf(role) } } })
    await payload.create({
      collection: 'users',
      context: { keepRoles: true },
      data: {
        email: emailOf(role),
        password: PASSWORD,
        name: PEOPLE[role],
        roles: [role],
        toursSeen: ALL_TOURS,
      } as never,
    })
  }
}

async function removeAccounts() {
  for (const role of Object.keys(PEOPLE) as Role[]) {
    await payload.delete({ collection: 'users', where: { email: { equals: emailOf(role) } } })
  }
}

/** An address with its placeholders filled: `{page:about}` is the page with that slug. */
async function addressOf(shot: Shot): Promise<string> {
  let address = shot.path
  for (const [token, slug] of address.matchAll(/\{page:([a-z-]+)\}/g)) {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      depth: 0,
      limit: 1,
    })
    if (!docs[0]) throw new Error(`No page "${slug}" for ${shot.name}: run pnpm seed`)
    address = address.replace(token, String(docs[0].id))
  }
  return address
}

const contexts = new Map<Role, BrowserContext>()
async function pageAs(browser: Browser, role: Role): Promise<Page> {
  let context = contexts.get(role)
  if (!context) {
    context = await browser.newContext({ viewport: VIEWPORT })
    const login = await context.request.post(`${base}/api/users/login`, {
      data: { email: emailOf(role), password: PASSWORD },
    })
    if (!login.ok()) throw new Error(`Couldn't sign in as ${role}: ${login.status()}`)
    contexts.set(role, context)
  }
  return context.newPage()
}

async function take(browser: Browser, shot: Shot) {
  const page = await pageAs(browser, shot.as)
  try {
    await page.goto(`${base}${await addressOf(shot)}`, { waitUntil: 'load', timeout: 180_000 })
    await page.waitForTimeout(3000)
    // The dev server's badge isn't part of the admin.
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
    for (const action of shot.before ?? []) {
      if ('click' in action) await page.locator(action.click).first().click()
      if ('open' in action) {
        const toggle = page.locator(`${action.open} .collapsible__toggle`).first()
        if (!(await toggle.getAttribute('class'))?.includes('collapsible__toggle--open')) {
          await toggle.click()
        }
      }
      if ('scroll' in action) await page.locator(action.scroll).first().scrollIntoViewIfNeeded()
      if ('hover' in action) await page.locator(action.hover).first().hover()
      // An opened section loads its fields.
      await page.waitForTimeout(2000)
    }
    if (shot.highlight) {
      const target = page.locator(shot.highlight).first()
      await target.scrollIntoViewIfNeeded()
      await target.evaluate((el) => {
        const style = (el as HTMLElement).style
        style.outline = '3px solid #ff4b1f'
        style.outlineOffset = '4px'
      })
    }
    await page.mouse.move(0, 0)
    // Pictures on the screen (the visual editor's photo library) finish loading first.
    await page
      .waitForFunction(() => [...document.images].every((image) => image.complete), undefined, {
        timeout: 20_000,
      })
      .catch(() => {})
    await page.waitForTimeout(400)
    const file = path.join(out, `${shot.name}.png`)
    const frame = shot.crop ? await page.locator(shot.crop).first().boundingBox() : null
    if (frame) {
      const margin = 24
      const x = Math.max(0, frame.x - margin)
      const y = Math.max(0, frame.y - margin)
      await page.screenshot({
        path: file,
        clip: {
          x,
          y,
          width: Math.min(VIEWPORT.width - x, frame.width + margin * 2),
          height: Math.min(VIEWPORT.height - y, frame.height + margin * 2),
        },
      })
    } else {
      await page.screenshot({ path: file })
    }
    console.log(`  ${shot.name}`)
  } finally {
    await page.close()
  }
}

await mkdir(out, { recursive: true })
await makeAccounts()
const browser = await chromium.launch()
const failed: string[] = []
try {
  for (const shot of SHOTS) {
    if (only && !only.has(shot.name)) continue
    try {
      await take(browser, shot)
    } catch (error) {
      failed.push(shot.name)
      console.error(`  ${shot.name} failed: ${(error as Error).message.split('\n')[0]}`)
    }
  }
} finally {
  await browser.close()
  await removeAccounts()
}
console.log(failed.length ? `Failed: ${failed.join(', ')}` : `Took ${SHOTS.length} pictures.`)
process.exit(failed.length ? 1 : 0)
