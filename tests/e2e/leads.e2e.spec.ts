import { expect, test } from '@playwright/test'
import type { Payload } from 'payload'

import type { Form, User } from '../../src/payload-types'
import { freshIp } from '../fixtures/test-ip'
import { localPayload } from './payload'
import { fromTheSite } from './from-the-site'
import { MAILPIT_URL } from './mailpit'

/**
 * M6 acceptance (ADR-0006): a visitor's visit request becomes a lead with its first-touch UTM
 * tags, its project, who they are and their visit date; the project's inbox and the visitor get
 * their emails (read from Mailpit, the test mailbox in docker-compose.yml); spam is refused;
 * sales sees leads and an editor doesn't. The seeded enquiry form routes Inner Circle to a test
 * inbox for the run, and is put back after.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const MAILPIT = MAILPIT_URL
const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const VISITOR = `e2e-lead-${RUN}@example.test`
const INBOX = `e2e-inner-circle-${RUN}@example.test`

let cms: Payload
let form: Form
let routing: Form['routing']
const users: User[] = []

async function mailTo(address: string) {
  const response = await fetch(
    `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`,
  )
  const body = (await response.json()) as {
    messages: { ID: string; Subject: string; ReplyTo?: { Address: string }[] }[]
  }
  return body.messages
}

async function textOf(id: string) {
  return ((await (await fetch(`${MAILPIT}/api/v1/message/${id}`)).json()) as { Text: string }).Text
}

test.beforeAll(async () => {
  test.setTimeout(120_000)
  const mailpit = await fetch(`${MAILPIT}/api/v1/info`).catch(() => null)
  expect(mailpit?.ok, 'Mailpit is the test mailbox: run `docker compose up -d`').toBe(true)
  cms = await localPayload()
  form = (await cms.find({ collection: 'forms', where: { title: { equals: 'Enquiry' } } })).docs[0]!
  routing = form.routing
  await cms.update({
    collection: 'forms',
    id: form.id,
    data: { routing: { ...routing, rules: [{ option: 'inner-circle', to: [INBOX] }] } },
  })
  for (const role of ['sales', 'editor'] as const) {
    users.push(
      await cms.create({
        collection: 'users',
        data: {
          name: `E2E ${role}`,
          email: `e2e-${role}-${RUN}@test.local`,
          password: PASSWORD,
          roles: [role],
        },
        context: { keepRoles: true },
      }),
    )
  }
})

test.afterAll(async () => {
  if (!cms) return
  if (form)
    await cms.update({ collection: 'forms', id: form.id, data: { routing } }).catch(() => {})
  await cms
    .delete({ collection: 'leads', where: { email: { contains: `-${RUN}@example.test` } } })
    .catch(() => {})
  for (const user of users) await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
})

test('a visit request becomes a lead with its first touch, and both emails arrive', async ({
  browser,
}) => {
  const context = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': freshIp() } })
  const page = await context.newPage()
  // The first landing carries the campaign's tags; the proxy keeps them for 90 days.
  await page.goto(`/?utm_source=e2e&utm_medium=test&utm_campaign=m6-${RUN}&still`)
  // A link with ?project= chooses the project, as CTA links carry it.
  await page.goto('/contact?project=inner-circle&still')
  const form = page.locator('form.qf')
  await expect(form.getByRole('button', { name: /^Select your project/ })).toContainText(
    'Inner Circle',
  )
  await form.getByLabel('Full name').fill('Asha E2E')
  await form.getByLabel('Email address').fill(VISITOR)
  await form.getByLabel('Phone number').fill('+91 98200 00000')
  await form.getByRole('button', { name: /^I am a/ }).click()
  await page.getByRole('option', { name: 'Investor' }).click()
  await form.getByLabel('Preferred visit date').fill('05 / 01 / 2027')
  await form.getByLabel('Message').fill('A weekend visit, please.')
  // The design's checks run first: the consent box is required.
  await form.getByRole('button', { name: /Request a visit/i }).click()
  await expect(form.locator('.err-t')).not.toBeEmpty()
  await form.getByRole('checkbox').check()
  await form.getByRole('button', { name: /Request a visit/i }).click()
  // The sent state is its own page (d-sent-1).
  await expect(page).toHaveURL(/\/thank-you$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('THANK YOU')
  await context.close()

  const [lead] = (
    await cms.find({ collection: 'leads', where: { email: { equals: VISITOR } }, depth: 1 })
  ).docs
  expect(lead).toMatchObject({
    name: 'Asha E2E',
    phone: '+91 98200 00000',
    utm: { source: 'e2e', medium: 'test', campaign: `m6-${RUN}` },
    source: 'e2e',
    locale: 'en',
    pageUrl: '/contact?project=inner-circle&still',
    consent: { given: true },
    status: 'new',
    profile: 'investor',
  })
  expect(lead!.project).toMatchObject({ slug: 'inner-circle' })
  expect(lead!.visitDate?.slice(0, 10)).toBe('2027-01-05')

  // The jobs queue sends them within seconds (src/lib/local-cron.ts runs it here).
  await expect
    .poll(async () => (await mailTo(INBOX)).length, { timeout: 90_000, intervals: [2_000] })
    .toBe(1)
  await expect
    .poll(async () => (await mailTo(VISITOR)).length, { timeout: 90_000, intervals: [2_000] })
    .toBe(1)
  const [team] = await mailTo(INBOX)
  expect(team!.Subject).toBe('New enquiry for Inner Circle: Asha E2E')
  expect(team!.ReplyTo?.[0]?.Address).toBe(VISITOR)
  const teamText = await textOf(team!.ID)
  expect(teamText).toContain('I am a: Investor')
  expect(teamText).toContain('Preferred visit date: 05 / 01 / 2027')
  expect(teamText).toContain(`/admin/collections/leads/${lead!.id}`)
  const [reply] = await mailTo(VISITOR)
  expect(await textOf(reply!.ID)).toMatch(/^Dear Asha,/)
})

test('spam is refused: a filled-in honeypot keeps nothing, and floods are cut off', async ({
  playwright,
  baseURL,
}) => {
  const api = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { 'x-forwarded-for': freshIp() },
  })
  const spam = `e2e-spam-${RUN}@example.test`
  const sent = await api.post('/api/forms/submit', {
    data: {
      form: form.id,
      website: 'https://spam.example',
      data: { name: 'Bot', email: spam, consent: true },
    },
  })
  expect(sent.status()).toBe(200)
  expect(await sent.json()).toEqual({ ok: true })
  expect(
    (await cms.find({ collection: 'leads', where: { email: { equals: spam } } })).totalDocs,
  ).toBe(0)

  // Four more (five in all) are allowed in ten minutes; the sixth isn't.
  for (let i = 0; i < 4; i++) {
    expect(
      (await api.post('/api/forms/submit', { data: { form: form.id, data: {} } })).status(),
    ).toBe(422)
  }
  const flood = await api.post('/api/forms/submit', { data: { form: form.id, data: {} } })
  expect(flood.status()).toBe(429)
  expect(await flood.json()).toMatchObject({ error: 'rateLimited' })
  await api.dispose()
})

test('sales sees the lead in the admin, with the export; an editor sees no leads', async ({
  browser,
  baseURL,
}) => {
  const [sales, editor] = users
  const signIn = async (user: User) => {
    const context = await browser.newContext()
    const login = await context.request.post(`${baseURL}/api/users/login`, {
      data: { email: user.email, password: PASSWORD },
    })
    expect(login.ok()).toBe(true)
    return context
  }

  const asSales = await signIn(sales!)
  const page = await asSales.newPage()
  await page.goto('/admin/collections/leads')
  await expect(page.getByRole('link', { name: 'Asha E2E' })).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('link', { name: 'Export CSV' })).toBeVisible()
  // The API calls carry what a browser would send from the site (the CSRF check).
  const api = { headers: fromTheSite(baseURL) }
  const csv = await asSales.request.get(`${baseURL}/api/leads/export.csv`, api)
  expect(csv.headers()['content-type']).toContain('text/csv')
  expect(await csv.text()).toContain(VISITOR)
  await asSales.close()

  const asEditor = await signIn(editor!)
  expect((await asEditor.request.get(`${baseURL}/api/leads`, api)).status()).toBe(403)
  expect((await asEditor.request.get(`${baseURL}/api/leads/export.csv`, api)).status()).toBe(403)
  const editorPage = await asEditor.newPage()
  await editorPage.goto('/admin')
  await expect(editorPage.getByRole('heading', { name: /^Waiting for review/ })).toBeVisible({
    timeout: 60_000,
  })
  await expect(editorPage.getByRole('link', { name: 'Leads', exact: true })).toHaveCount(0)
  await asEditor.close()
})
