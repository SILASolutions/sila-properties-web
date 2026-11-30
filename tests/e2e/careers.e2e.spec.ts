import { expect, test } from '@playwright/test'
import type { Payload } from 'payload'

import type { Application, Job, User } from '../../src/payload-types'
import { minimalPdf } from '../fixtures/minimal-pdf'
import { freshIp } from '../fixtures/test-ip'
import { localPayload } from './payload'
import { fromTheSite } from './from-the-site'
import { MAILPIT_URL } from './mailpit'

/**
 * M9 acceptance: the careers pages show the open roles (pnpm seed's three samples) and filter
 * them; a job's page carries valid JobPosting data; an application with a CV goes through end to
 * end, and its confirmation arrives (Mailpit); the CV's address answers HR only; HR sees the
 * pipeline.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const MAILPIT = MAILPIT_URL
const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const APPLICANT = `e2e-applicant-${RUN}@example.test`
const SLUG = 'facility-manager-mumbai'

let cms: Payload
let job: Job
const users: Record<'hr' | 'editor', User | undefined> = { hr: undefined, editor: undefined }

test.beforeAll(async () => {
  test.setTimeout(120_000)
  cms = await localPayload()
  job = (await cms.find({ collection: 'jobs', where: { slug: { equals: SLUG } } })).docs[0]!
  expect(job, 'the sample jobs (pnpm seed)').toBeTruthy()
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

test.afterAll(async () => {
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
})

test('/careers lists the open roles and filters them', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/careers?still')
  const rows = page.locator('.jr:not([hidden])')
  await expect(rows).toHaveCount(3)
  await page.getByRole('button', { name: /^Division/ }).click()
  await page.getByRole('option', { name: 'FFS Food Services' }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Catering Supervisor')
  await page.getByRole('button', { name: /^Type/ }).click()
  await page.getByRole('option', { name: 'Full time' }).click()
  await expect(rows).toHaveCount(0)
  await expect(page.getByRole('status')).toHaveText('No roles match these filters.')
})

test('a job’s page has its details and JobPosting data Google requires', async ({ page }) => {
  await page.goto(`/careers/${SLUG}?still`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Facility Manager')
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  ) as Record<string, unknown>
  expect(data).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: 'Facility Manager',
    employmentType: 'FULL_TIME',
    validThrough: '2027-03-31T23:59:59+05:30',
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
  await form.getByLabel('Name').fill('Asha E2E')
  await form.getByLabel('Email').fill(APPLICANT)
  await form.getByLabel('Current role').fill('Assistant Facility Manager')
  await form.getByRole('button', { name: /Send Application/ }).click()
  await expect(form.locator('.err-t')).toHaveText('Please attach your CV.')
  await form.getByLabel('CV', { exact: true }).setInputFiles({
    name: 'Asha CV.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(minimalPdf()),
  })
  await form.getByRole('checkbox').check()
  await form.getByRole('button', { name: /Send Application/ }).click()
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
