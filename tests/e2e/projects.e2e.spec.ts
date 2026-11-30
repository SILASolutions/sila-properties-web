import { type APIRequestContext, expect, type Page, request, test } from '@playwright/test'
import type { Payload } from 'payload'

import type { User } from '../../src/payload-types'
import { localPayload } from './payload'

/**
 * M11 acceptance: on /projects the map, the filters and the address stay in step, at 1440 and
 * 390; a project's page has its facts and BreadcrumbList data; a project a publisher adds in the
 * admin is on the map once published. Sample projects: pnpm seed's, the reference's 37.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const NAME = `E2E Riverside ${RUN}`

let cms: Payload
let publisher: User
let api: APIRequestContext | undefined

const status = (page: Page) => page.locator('.pcount')
const shownCards = (page: Page) => page.locator('.pgi:not([hidden])')

test.beforeAll(async () => {
  test.setTimeout(120_000)
  cms = await localPayload()
  publisher = await cms.create({
    collection: 'users',
    data: {
      name: 'E2E publisher',
      email: `e2e-publisher-${RUN}@test.local`,
      password: PASSWORD,
      roles: ['publisher'],
    },
    context: { keepRoles: true },
  })
})

test.afterAll(async () => {
  if (!cms) return
  // Through the site, so it forgets the project; the local API is the fallback.
  const { docs } = await cms.find({ collection: 'projects', where: { name: { equals: NAME } } })
  for (const project of docs) {
    const gone = await api?.delete(`/api/projects/${project.id}`).catch(() => undefined)
    if (!gone?.ok()) await cms.delete({ collection: 'projects', id: project.id }).catch(() => {})
  }
  await api?.dispose()
  if (publisher) await cms.delete({ collection: 'users', id: publisher.id }).catch(() => {})
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const) {
  test(`the map, the filters and the address stay in step at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/projects?still')
    await expect(status(page)).toHaveText('37 of 37 projects')
    // The grid for this width shows; the other is hidden.
    await expect(page.locator(width > 760 ? '.pgr.desk' : '.pgr.mob')).toBeVisible()
    await expect(page.locator(width > 760 ? '.pgr.mob' : '.pgr.desk')).toBeHidden()

    // A city on the map: the list, the city filter and the address follow; its square is orange.
    const mumbai = page.getByRole('button', { name: 'Projects in Mumbai: 14' })
    await mumbai.click()
    await expect(mumbai).toHaveAttribute('aria-pressed', 'true')
    await expect(status(page)).toHaveText('14 of 37 projects')
    await expect(shownCards(page)).toHaveCount(14)
    await expect(page).toHaveURL(/[?&]city=mumbai\b/)
    await expect(
      page.locator('#projects-directory-city-value, [id$="-city-value"]').first(),
    ).toHaveText('Mumbai')
    await expect(page.locator('.pgr b.o:visible')).toHaveCount(1)

    // A sector from its filter narrows the list further and joins the address.
    await page.getByRole('button', { name: /^Sector/ }).click()
    await page.getByRole('option', { name: 'Education Campuses' }).click()
    await expect(status(page)).toHaveText('3 of 37 projects')
    await expect(page).toHaveURL(/sector=education-campuses/)
    await expect(mumbai).toHaveAttribute('aria-pressed', 'true')

    // The address brings the same view back.
    await page.reload()
    await expect(status(page)).toHaveText('3 of 37 projects')
    await expect(page.getByRole('button', { name: 'Projects in Mumbai: 14' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // The city filter moves the map; clearing brings everything back.
    await page.getByRole('button', { name: /^City/ }).click()
    await page.getByRole('option', { name: 'Bengaluru' }).click()
    await expect(page.getByRole('button', { name: 'Projects in Bengaluru: 6' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByRole('button', { name: 'Projects in Mumbai: 14' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(status(page)).toHaveText('37 of 37 projects')
    await expect(page).toHaveURL(/\/projects\?still=?$/)
  })
}

test('every city on the map can be clicked whole: no label covers another', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/projects?still')
  const map = page.locator('.pmap')
  await map.scrollIntoViewIfNeeded()
  await expect(map.locator('.pmc').first()).toBeVisible()
  // Mumbai and Pune sit a row apart, closer than a label is tall.
  const overlaps = await map.locator('.pmc').evaluateAll((labels) => {
    const boxes = labels.map((el) => ({ name: el.textContent, box: el.getBoundingClientRect() }))
    return boxes.flatMap((a, i) =>
      boxes
        .slice(i + 1)
        .filter(
          ({ box: b }) =>
            a.box.left < b.right &&
            b.left < a.box.right &&
            a.box.top < b.bottom &&
            b.top < a.box.bottom,
        )
        .map((b) => `${a.name} × ${b.name}`),
    )
  })
  expect(overlaps).toEqual([])
  const mumbai = map.getByRole('button', { name: /^Projects in Mumbai/ })
  await mumbai.click()
  await expect(mumbai).toHaveAttribute('aria-pressed', 'true')
})

test('a project’s page has its facts, a link to its division and BreadcrumbList data', async ({
  page,
}) => {
  await page.goto('/projects/altimus-mumbai?still')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Altimus')
  const facts = page.locator('dl.jm')
  await expect(facts).toContainText('Mumbai, Maharashtra')
  await expect(facts).toContainText('Commercial Offices & IT Parks')
  await expect(facts.getByRole('link', { name: 'Integrated Facility Management' })).toHaveAttribute(
    'href',
    '/services/facilities',
  )
  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
    (text) => JSON.parse(text) as { '@type': string; itemListElement?: { name: string }[] },
  )
  const trail = data.find((item) => item['@type'] === 'BreadcrumbList')
  expect(trail?.itemListElement?.map((item) => item.name).slice(1)).toEqual([
    'All projects',
    'Altimus',
  ])
  const image = await page.locator('meta[property="og:image"]').getAttribute('content')
  const png = await page.request.get(image!)
  expect(png.headers()['content-type']).toBe('image/png')
})

test('a project a publisher adds in the admin is on the map once published', async ({ page }) => {
  test.setTimeout(180_000)
  api = await request.newContext({ baseURL: test.info().project.use.baseURL })
  expect(
    (
      await api.post('/api/users/login', { data: { email: publisher.email, password: PASSWORD } })
    ).ok(),
  ).toBe(true)
  const login = await page.request.post('/api/users/login', {
    data: { email: publisher.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)

  // Pune isn't on the map yet.
  await page.goto('/projects?still')
  await expect(page.getByRole('button', { name: /^Projects in Pune:/ })).toHaveCount(0)

  await page.goto('/admin/collections/projects/create')
  const name = page.locator('#field-name')
  await expect(name).toBeVisible({ timeout: 60_000 })
  const publish = page.getByRole('button', { name: 'Publish changes' })
  // Typed once the form has loaded (the button enables then). The slug is left to the site,
  // which makes it from the name (ADR-0013).
  await expect(async () => {
    await name.fill(NAME)
    await page.locator('#field-city').fill('Pune')
    await page.locator('#field-geo__lat').fill('18.5204')
    await page.locator('#field-geo__lng').fill('73.8567')
    await expect(publish).toBeEnabled({ timeout: 2_000 })
  }).toPass({ timeout: 90_000 })
  await expect(async () => {
    if (await publish.isEnabled()) await publish.click({ timeout: 2_000 }).catch(() => {})
    const { docs } = await cms.find({ collection: 'projects', where: { name: { equals: NAME } } })
    expect(docs[0]?._status).toBe('published')
  }).toPass({ timeout: 120_000, intervals: [2_000] })

  // On the map, with its square, and in the list.
  await expect(async () => {
    await page.goto('/projects?still')
    await expect(page.getByRole('button', { name: 'Projects in Pune: 1' })).toBeVisible({
      timeout: 2_000,
    })
  }).toPass({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Projects in Pune: 1' }).click()
  await expect(shownCards(page)).toHaveCount(1)
  await expect(shownCards(page).first()).toContainText(NAME)
  await expect(page.locator('.pgr b.o:visible')).toHaveCount(1)
})
