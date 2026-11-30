import { expect, test } from '@playwright/test'
import type { Payload } from 'payload'

import { endOfDayInIndia } from '../../src/lib/careers/job-posting'
import type { Application, Job, User } from '../../src/payload-types'
import { minimalPdf } from '../fixtures/minimal-pdf'
import { freshIp } from '../fixtures/test-ip'
import { localPayload } from './payload'
import { fromTheSite } from './from-the-site'
import { MAILPIT_URL } from './mailpit'

/**
 * M7 acceptance (ADR-0007): /careers draws an open role as the design's row, and its Apply leads
 * to the role's form; a role's page carries valid JobPosting data; an application with a CV goes
 * through end to end, and its confirmation arrives (Mailpit); the CV's address answers HR only;
 * HR sees the pipeline. The seed has no roles (none are invented), so the spec opens its own and
 * removes it after.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const MAILPIT = MAILPIT_URL
const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const APPLICANT = `e2e-applicant-${RUN}@example.test`
const SLUG = `e2e-role-${RUN}`
const TITLE = `Project manager ${RUN}`
// Open for another 90 days, through the end of that day in India.
const CLOSES = new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10)

let cms: Payload
let job: Job

/** Writes from this process don't reach the site's cache: ask the site to refresh it. */
async function refreshSite(baseURL: string | undefined) {
  const response = await fetch(new URL('/api/site/revalidate', baseURL), {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  })
  expect(response.ok, 'POST /api/site/revalidate (CRON_SECRET)').toBe(true)
}
const users: Record<'hr' | 'editor', User | undefined> = { hr: undefined, editor: undefined }

test.beforeAll(async ({ baseURL }) => {
  test.setTimeout(120_000)
  cms = await localPayload()
  job = await cms.create({
    collection: 'jobs',
    data: {
      title: TITLE,
      team: 'Projects',
      city: 'Mumbai',
      type: 'full-time',
      experience: '8 to 12 years',
      status: 'open',
      closingDate: `${CLOSES}T00:00:00.000Z`,
      slug: SLUG,
      description: {
        root: {
          type: 'root',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          children: [
            {
              type: 'paragraph',
              version: 1,
              direction: 'ltr',
              format: '',
              indent: 0,
              textFormat: 0,
              children: [
                {
                  type: 'text',
                  version: 1,
                  text: 'Lead a residential project from design to handover.',
                  format: 0,
                  detail: 0,
                  mode: 'normal',
                  style: '',
                },
              ],
            },
          ],
        },
      },
    },
  })
  await refreshSite(baseURL)
  for (const role of ['hr', 'editor'] as const) {
    users[role] = await cms.create({
      collection: 'users',
      data: {
        name: `E2E ${role}`,
        email: `e2e-${role}-${RUN}@test.local`,
        password: PASSWORD,
        roles: [role],
      },
      context: { keepRoles: true },
    })
  }
})

test.afterAll(async ({ baseURL }) => {
  if (!cms) return
  const { docs } = await cms.find({
    collection: 'applications',
    where: { email: { equals: APPLICANT } },
    depth: 0,
  })
  for (const application of docs) {
    await cms.delete({ collection: 'applications', id: application.id }).catch(() => {})
    const cv = typeof application.cv === 'object' ? application.cv?.id : application.cv
    if (cv) await cms.delete({ collection: 'private-files', id: cv }).catch(() => {})
  }
  for (const user of Object.values(users)) {
    if (user) await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
  }
  if (job) {
    await cms.delete({ collection: 'jobs', id: job.id }).catch(() => {})
    await refreshSite(baseURL).catch(() => {})
  }
})

test('/careers draws the open role as the design’s row; Apply leads to its form', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.goto('/careers?still')
  const row = page.locator('.jr', { hasText: TITLE })
  await expect(row).toBeVisible()
  await expect(row.locator('.jr-t')).toHaveText('Projects')
  await expect(row.locator('.jr-m > span')).toHaveText(['Mumbai', 'Full time'])
  // The design draws no filters.
  await expect(page.locator('.jf')).toHaveCount(0)
  await row.getByRole('link', { name: 'Apply' }).click()
  await expect(page).toHaveURL(new RegExp(`/careers/${SLUG}#apply$`))
  await expect(page.locator('form.ap')).toBeVisible()
})

test('a role’s page has its details and JobPosting data Google requires', async ({ page }) => {
  await page.goto(`/careers/${SLUG}?still`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TITLE)
  const crumbs = page.locator('nav.bc')
  await expect(crumbs.getByRole('link')).toHaveText(['Home', 'Careers'])
  const nodes = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '[]',
  ) as Record<string, unknown>[]
  const data = nodes.find((node) => node['@type'] === 'JobPosting')!
  // The visible trail, as data: Home, Careers, the role.
  const trail = nodes.find((node) => node['@type'] === 'BreadcrumbList') as {
    itemListElement: { name: string }[]
  }
  expect(trail.itemListElement.map((step) => step.name)).toEqual(['Home', 'Careers', TITLE])
  expect(data).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: TITLE,
    employmentType: 'FULL_TIME',
    validThrough: endOfDayInIndia(`${CLOSES}T00:00:00.000Z`),
    directApply: true,
    hiringOrganization: { '@type': 'Organization' },
    jobLocation: { '@type': 'Place', address: { addressLocality: 'Mumbai', addressCountry: 'IN' } },
  })
  expect(String(data.description)).toContain('<p>')
  expect(Number.isNaN(Date.parse(String(data.datePosted)))).toBe(false)
  expect(String(data.url)).toMatch(new RegExp(`/careers/${SLUG}$`))
})

test('an application with a CV goes through, and its confirmation arrives', async ({ browser }) => {
  const context = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': freshIp() } })
  const page = await context.newPage()
  await page.goto(`/careers/${SLUG}?still`)
  const form = page.locator('form.ap')
  await form.getByLabel('Full name').fill('Asha E2E')
  await form.getByLabel('Email address').fill(APPLICANT)
  await form.getByLabel('Current role').fill('Assistant project manager')
  await form.getByRole('button', { name: /Send application/ }).click()
  await expect(form.locator('.err-t')).toHaveText('Please attach your CV.')
  await form.getByLabel('Attach your CV').setInputFiles({
    name: 'Asha CV.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(minimalPdf()),
  })
  await form.getByRole('checkbox').check()
  await form.getByRole('button', { name: /Send application/ }).click()
  await expect(form.getByRole('status')).toHaveText(
    'Thank you, Asha. We have received your application.',
    { timeout: 30_000 },
  )
  await context.close()

  const [application] = (
    await cms.find({
      collection: 'applications',
      where: { email: { equals: APPLICANT } },
      depth: 1,
    })
  ).docs as Application[]
  expect(application).toMatchObject({
    name: 'Asha E2E',
    status: 'new',
    consent: true,
    locale: 'en',
  })
  expect((application!.job as Job).id).toBe(job.id)

  // The jobs queue sends it within seconds (src/lib/local-cron.ts runs it here).
  await expect
    .poll(
      async () => {
        const response = await fetch(
          `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${APPLICANT}"`)}`,
        )
        return ((await response.json()) as { messages_count: number }).messages_count
      },
      { timeout: 90_000, intervals: [2_000] },
    )
    .toBe(1)
})

test('the CV’s address answers HR only', async ({ playwright, baseURL }) => {
  const [application] = (
    await cms.find({
      collection: 'applications',
      where: { email: { equals: APPLICANT } },
      depth: 1,
    })
  ).docs
  const file = application!.cv as { url: string; filename: string }
  expect(file.filename).toMatch(/^cv-[0-9a-f-]{36}\.pdf$/)
  const address = new URL(file.url, baseURL).pathname

  const as = async (role?: 'hr' | 'editor') => {
    const api = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: fromTheSite(baseURL),
    })
    if (role) {
      const login = await api.post('/api/users/login', {
        data: { email: users[role]!.email, password: PASSWORD },
      })
      expect(login.ok()).toBe(true)
    }
    const response = await api.get(address)
    const result = { status: response.status(), type: response.headers()['content-type'] }
    await api.dispose()
    return result
  }
  expect((await as()).status).toBe(403)
  expect((await as('editor')).status).toBe(403)
  expect(await as('hr')).toMatchObject({ status: 200, type: 'application/pdf' })
})

test('HR sees the application in the pipeline', async ({ browser, baseURL }) => {
  const context = await browser.newContext()
  const login = await context.request.post(`${baseURL}/api/users/login`, {
    data: { email: users.hr!.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
  const page = await context.newPage()
  await page.goto('/admin/collections/applications')
  const pipeline = page.getByRole('region', { name: 'Hiring pipeline' })
  await expect(pipeline).toBeVisible({ timeout: 60_000 })
  await expect(pipeline.getByRole('link', { name: 'Asha E2E' })).toBeVisible()
  await context.close()
})
