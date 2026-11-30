import { type APIRequestContext, expect, type Page, request, test } from '@playwright/test'
import type { Payload } from 'payload'

import type { User } from '../../src/payload-types'
import { localPayload } from './payload'

/**
 * The projects end to end (M8, ADR-0008):
 * - the Portfolio's tabs show their category's cards and keep the choice in the address, at
 *   1920 and 390;
 * - a project's page carries its RERA line, its place and trail as data, its share card, and the
 *   enquiry with the project chosen;
 * - a project a publisher adds in the admin is in the Portfolio once published.
 * Sample projects: pnpm seed's six.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const NAME = `E2E Riverside ${RUN}`

let cms: Payload
let publisher: User
let api: APIRequestContext | undefined

const tabs = (page: Page) => page.getByRole('group', { name: 'Filter the portfolio' })
const shownCards = (page: Page) => page.locator('.pfg-g > li:not([hidden])')
/** A tab's count, from its label: "Second Homes (02)". */
const countOf = async (page: Page, tab: RegExp) =>
  Number(
    /\((\d+)\)/.exec(
      (await tabs(page).getByRole('button', { name: tab }).textContent()) ?? '',
    )?.[1],
  )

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
  [1920, 1080],
  [390, 844],
] as const) {
  test(`the Portfolio's tabs show their category and keep it in the address at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/portfolio?still')
    const all = tabs(page).getByRole('button', { name: /^All/ })
    await expect(all).toHaveAttribute('aria-pressed', 'true')
    const total = await countOf(page, /^All/)
    await expect(shownCards(page)).toHaveCount(total)

    // A tab shows its own cards only, and joins the address.
    const second = tabs(page).getByRole('button', { name: /^Second Homes/ })
    const count = await countOf(page, /^Second Homes/)
    await second.click()
    await expect(second).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(/[?&]category=second-homes\b/)
    await expect(shownCards(page)).toHaveCount(count)
    for (const card of await shownCards(page).all())
      await expect(card).toHaveAttribute('data-category', 'second-homes')

    // The address brings the same view back; All brings everything back.
    await page.reload()
    await expect(second).toHaveAttribute('aria-pressed', 'true')
    await expect(shownCards(page)).toHaveCount(count)
    await all.click()
    await expect(page).not.toHaveURL(/category=/)
    await expect(shownCards(page)).toHaveCount(total)
  })
}

test('a project’s page: its RERA line, its place and trail as data, the enquiry chosen', async ({
  page,
}) => {
  await page.goto('/projects/inner-circle?still')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inner Circle')
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible()
  await expect(page.locator('.pjh-r')).toContainText('MahaRERA')

  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(
    (text) => [JSON.parse(text)].flat() as Record<string, unknown>[],
  )
  expect(data.find((node) => node['@type'] === 'Residence')).toMatchObject({
    name: 'Inner Circle',
    address: { addressLocality: 'Alibaug', addressCountry: 'IN' },
  })
  const trail = data.find((node) => node['@type'] === 'BreadcrumbList') as {
    itemListElement: { name: string }[]
  }
  expect(trail.itemListElement.map((step) => step.name)).toEqual([
    'Home',
    'Portfolio',
    'Inner Circle',
  ])
  const image = await page.locator('meta[property="og:image"]').getAttribute('content')
  const png = await page.request.get(image!)
  expect(png.headers()['content-type']).toBe('image/png')

  // The enquiry at its foot, with this project chosen.
  await expect(page.locator('form.qf input[name="project"]')).toHaveValue('inner-circle')
})

test('a project a publisher adds in the admin is in the Portfolio once published', async ({
  page,
}) => {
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

  await page.goto('/portfolio?still')
  await expect(page.locator('.pfg-g', { hasText: NAME })).toHaveCount(0)

  await page.goto('/admin/collections/projects/create')
  const name = page.locator('#field-name')
  await expect(name).toBeVisible({ timeout: 60_000 })
  const publish = page.getByRole('button', { name: 'Publish changes' })
  // Typed once the form has loaded (the button enables then). The slug is left to the site,
  // which makes it from the name (ADR-0013 in sila-web).
  await expect(async () => {
    await name.fill(NAME)
    await page.locator('#field-category').click()
    await page.locator('.rs__option', { hasText: 'Second Homes' }).click({ timeout: 2_000 })
    await page.locator('#field-tagline').fill('A test project by the river')
    await page.locator('#field-city').fill('Alibaug')
    await expect(publish).toBeEnabled({ timeout: 2_000 })
  }).toPass({ timeout: 90_000 })
  await expect(async () => {
    if (await publish.isEnabled()) await publish.click({ timeout: 2_000 }).catch(() => {})
    const { docs } = await cms.find({ collection: 'projects', where: { name: { equals: NAME } } })
    expect(docs[0]?._status).toBe('published')
  }).toPass({ timeout: 120_000, intervals: [2_000] })

  // In the Portfolio, under its tab, with "Render to follow" until it has a photo.
  await expect(async () => {
    await page.goto('/portfolio?category=second-homes&still')
    await expect(shownCards(page).filter({ hasText: NAME })).toHaveCount(1, { timeout: 2_000 })
  }).toPass({ timeout: 60_000 })
  await expect(shownCards(page).filter({ hasText: NAME }).locator('.pfg-tbc')).toBeVisible()
})
