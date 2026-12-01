import {
  type APIRequestContext,
  expect,
  type Page as Browser,
  request,
  test,
} from '@playwright/test'
import type { Payload } from 'payload'

import type { Download, DownloadFile, Form, Insight, Page, User } from '../../src/payload-types'
import { paragraph, richText } from '../../src/seed/lexical'
import { minimalPdf } from '../fixtures/minimal-pdf'
import { freshIp } from '../fixtures/test-ip'
import { localPayload } from './payload'
import { fromTheSite } from './from-the-site'

/**
 * M10 acceptance: a case study an editor writes appears on /insights, its division's page and
 * /search within 60s of being published. Editors can't publish (CLAUDE.md), so a publisher
 * publishes it from the admin (ADR-0012). Its page carries Article and BreadcrumbList data and a
 * generated share image. A gated download's file is released only through its form, an open
 * one's at once, and neither file's address answers without a release.
 *
 * What the site shows is created and removed through its REST API, as the publisher, so the
 * site's own hooks refresh its cache; the local API (this worker) only sets up users and drafts.
 */
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `E2e-${RUN}-pass!`
const TITLE = `E2E case study ${RUN}`
const SLUG = `e2e-case-study-${RUN}`
const PAGE = `e2e-downloads-${RUN}`
const VISITOR = `e2e-download-${RUN}@example.test`
const HREF = `/insights/${SLUG}`

let cms: Payload
let editor: User
let publisher: User
let insight: Insight
let publishedAt = 0
let api: APIRequestContext | undefined
/** What the publisher created through the REST API, removed the same way afterwards. */
const made: { collection: 'pages' | 'downloads' | 'download-files'; id: number }[] = []

async function makeUser(role: 'editor' | 'publisher') {
  return cms.create({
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

async function signIn(browser: Browser, user: User) {
  const response = await browser.request.post('/api/users/login', {
    data: { email: user.email, password: PASSWORD },
  })
  expect(response.ok()).toBe(true)
}

/** The publisher's REST client. */
async function publisherApi() {
  if (api) return api
  const baseURL = test.info().project.use.baseURL
  api = await request.newContext({ baseURL, extraHTTPHeaders: fromTheSite(baseURL) })
  const login = await api.post('/api/users/login', {
    data: { email: publisher.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
  return api
}

async function create<T extends { id: number }>(
  collection: 'pages' | 'downloads',
  data: Record<string, unknown>,
): Promise<T> {
  const response = await (await publisherApi()).post(`/api/${collection}`, { data })
  expect(response.ok(), await response.text()).toBe(true)
  const { doc } = (await response.json()) as { doc: T }
  made.push({ collection, id: doc.id })
  return doc
}

/** A private download file, uploaded as the publisher: the minimal PDF (local disk, no S3). */
async function upload(name: string): Promise<DownloadFile> {
  const response = await (
    await publisherApi()
  ).post('/api/download-files', {
    multipart: {
      file: { name, mimeType: 'application/pdf', buffer: Buffer.from(minimalPdf()) },
      _payload: '{}',
    },
  })
  expect(response.ok(), await response.text()).toBe(true)
  const { doc } = (await response.json()) as { doc: DownloadFile }
  made.push({ collection: 'download-files', id: doc.id })
  return doc
}

test.beforeAll(async () => {
  test.setTimeout(120_000)
  cms = await localPayload()
  editor = await makeUser('editor')
  publisher = await makeUser('publisher')
  const [facilities] = (
    await cms.find({ collection: 'divisions', where: { slug: { equals: 'facilities' } } })
  ).docs
  expect(facilities, 'the divisions (pnpm seed)').toBeTruthy()
  // The editor writes it and sends it for review, as a draft.
  insight = (await cms.create({
    collection: 'insights',
    data: {
      title: TITLE,
      slug: SLUG,
      type: 'case-study',
      excerpt: 'How one campus brought every service under a single team.',
      divisions: [facilities!.id],
      body: [
        {
          blockType: 'insightText',
          text: richText(paragraph('Twelve vendors became one team in ninety days.')),
        },
        { blockType: 'insightQuote', quote: 'The site has never run better.' },
      ],
      reviewStatus: 'pending',
    } as never,
    draft: true,
    user: editor,
    overrideAccess: false,
  })) as Insight
})

test.afterAll(async () => {
  if (!cms) return
  await cms.delete({ collection: 'leads', where: { email: { equals: VISITOR } } }).catch(() => {})
  // Through the site, so it forgets them; the local API is the fallback.
  const rest = publisher ? await publisherApi().catch(() => undefined) : undefined
  const remove = [
    ...made.reverse(),
    ...(insight ? [{ collection: 'insights' as const, id: insight.id }] : []),
  ]
  for (const { collection, id } of remove) {
    const gone = await rest?.delete(`/api/${collection}/${id}`).catch(() => undefined)
    if (!gone?.ok()) await cms.delete({ collection, id }).catch(() => {})
  }
  await api?.dispose()
  for (const user of [editor, publisher]) {
    if (user) await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
  }
})

test('the editor can’t publish the case study', async () => {
  await expect(
    cms.update({
      collection: 'insights',
      id: insight.id,
      data: { _status: 'published' } as never,
      user: editor,
      overrideAccess: false,
    }),
  ).rejects.toThrow()
  const stored = await cms.findByID({ collection: 'insights', id: insight.id, draft: true })
  expect(stored._status).toBe('draft')
})

test('a publisher publishes it from the admin', async ({ page: browser }) => {
  // The admin is the heaviest client app; with the other specs alongside, it hydrates slowly.
  test.setTimeout(180_000)
  await signIn(browser, publisher)
  await browser.goto(`/admin/collections/insights/${insight.id}`)
  const publish = browser.getByRole('button', { name: 'Publish changes' })
  await expect(publish).toBeVisible({ timeout: 60_000 })
  // The button is disabled until the form has loaded, and again once there's nothing left to
  // publish; a click before React hydrates it does nothing. So click it while it's enabled,
  // until the case study is live.
  await expect(async () => {
    if (await publish.isEnabled()) await publish.click({ timeout: 2_000 }).catch(() => {})
    const stored = await cms.findByID({ collection: 'insights', id: insight.id, depth: 0 })
    expect(stored._status).toBe('published')
  }).toPass({ timeout: 150_000, intervals: [2_000] })
  publishedAt = Date.now()
})

test('within 60s it’s on /insights, its division’s page and /search', async ({ page: browser }) => {
  expect(publishedAt, 'published in the test before').toBeGreaterThan(0)
  const deadline = publishedAt + 60_000
  const shows = (path: string) =>
    expect
      .poll(
        async () => {
          const response = await browser.request.get(path)
          return response.ok() && (await response.text()).includes(`href="${HREF}"`)
        },
        { timeout: Math.max(deadline - Date.now(), 1_000), intervals: [1_000] },
      )
      .toBe(true)
  await shows('/insights')
  await shows('/services/facilities')
  await shows(`/search?q=${encodeURIComponent(RUN)}`)
  expect(Date.now()).toBeLessThan(deadline)

  // On /insights it's a card under its tab, and not under another.
  await browser.goto('/insights?still')
  const card = browser.getByRole('link', { name: TITLE })
  await expect(card).toBeVisible()
  await browser.getByRole('tab', { name: 'Case studies' }).click()
  await expect(card).toBeVisible()
  await browser.getByRole('tab', { name: 'Articles' }).click()
  await expect(card).toBeHidden()

  // The search page lists it as a result linking to it.
  await browser.goto(`/search?q=${encodeURIComponent(RUN)}&still`)
  await expect(browser.getByRole('link', { name: TITLE })).toHaveAttribute('href', HREF)
})

test('its page has Article and BreadcrumbList data, and a generated share image', async ({
  page: browser,
}) => {
  await browser.goto(`${HREF}?still`)
  await expect(browser.getByRole('heading', { level: 1 })).toHaveText(TITLE)
  await expect(browser.locator('.ibq')).toContainText('The site has never run better.')
  const data = (
    await browser.locator('script[type="application/ld+json"]').allTextContents()
  ).flatMap((text) => JSON.parse(text) as Record<string, unknown>[])
  const article = data.find((item) => item['@type'] === 'Article')
  expect(article).toMatchObject({
    headline: TITLE,
    description: 'How one campus brought every service under a single team.',
    publisher: { '@type': 'Organization' },
    mainEntityOfPage: { '@id': expect.stringContaining(HREF) },
  })
  expect(article!.datePublished).toBeTruthy()
  const trail = data.find((item) => item['@type'] === 'BreadcrumbList') as {
    itemListElement: { position: number; name: string }[]
  }
  expect(trail.itemListElement.map((item) => item.name)).toEqual([
    expect.any(String),
    'All insights',
    TITLE,
  ])

  const image = await browser.locator('meta[property="og:image"]').getAttribute('content')
  expect(image).toContain(`/api/og?kind=insights&id=${insight.id}`)
  const png = await browser.request.get(image!)
  expect(png.status()).toBe(200)
  expect(png.headers()['content-type']).toBe('image/png')
  const bytes = await png.body()
  // The PNG signature, then the header chunk's width and height.
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG')
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630])
})

test('a gated download is released through its form; an open one at once', async ({ browser }) => {
  test.setTimeout(180_000)
  const [form] = (await cms.find({ collection: 'forms', where: { title: { equals: 'Enquiry' } } }))
    .docs as Form[]
  expect(form, 'the enquiry form (pnpm seed)').toBeTruthy()
  const gatedFile = await upload(`e2e-report-${RUN}.pdf`)
  const openFile = await upload(`e2e-brochure-${RUN}.pdf`)
  const gatedDownload = await create<Download>('downloads', {
    title: `E2E report ${RUN}`,
    type: 'report',
    file: gatedFile.id,
    gated: true,
    gateForm: form!.id,
    _status: 'published',
  })
  const openDownload = await create<Download>('downloads', {
    title: `E2E brochure ${RUN}`,
    type: 'brochure',
    file: openFile.id,
    _status: 'published',
  })
  await create<Page>('pages', {
    title: `E2E downloads ${RUN}`,
    slug: PAGE,
    layout: [{ blockType: 'downloadsList', type: 'all', header: { title: 'DOWNLOADS' } }],
    _status: 'published',
  })

  const context = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': freshIp() } })
  const visitor = await context.newPage()
  await visitor.goto(`/${PAGE}?still`)

  // Without a release, neither file's address answers.
  for (const file of [gatedFile, openFile]) {
    const bare = await context.request.get(`/api/download-files/file/${file.filename}`)
    expect(bare.status()).toBe(403)
  }

  // The gated one: its form, then the file.
  const gated = visitor.locator('li.dr', { hasText: `E2E report ${RUN}` })
  await gated.getByText('Request').click()
  await gated.getByLabel('Name').fill('Asha E2E')
  await gated.getByLabel('Email').fill(VISITOR)
  await gated.getByRole('checkbox').check()
  await gated.getByRole('button', { name: /Download/ }).click()
  await expect(gated.getByText('Your download is ready.')).toBeVisible({ timeout: 30_000 })
  const link = gated.getByRole('link', { name: 'Download' })
  const released = (await link.getAttribute('href'))!
  expect(released).toMatch(
    new RegExp(`^/api/download-files/file/${gatedFile.filename}\\?release=\\d+\\.[\\w-]+$`),
  )
  const file = await context.request.get(released)
  expect(file.status()).toBe(200)
  expect(file.headers()['content-type']).toContain('application/pdf')
  expect((await file.body()).subarray(0, 5).toString('latin1')).toBe('%PDF-')
  // A release is for its own file only.
  const token = new URL(released, 'http://site.test').searchParams.get('release')!
  const other = await context.request.get(
    `/api/download-files/file/${openFile.filename}?release=${token}`,
  )
  expect(other.status()).toBe(403)
  const [lead] = (
    await cms.find({ collection: 'leads', where: { email: { equals: VISITOR } }, depth: 0 })
  ).docs
  expect(lead?.download).toBe(gatedDownload.id)

  // The open one redirects to a release straight away; the gated one's address isn't open.
  const open = visitor.locator('li.dr', { hasText: `E2E brochure ${RUN}` })
  const direct = (await open.getByRole('link', { name: 'Download' }).getAttribute('href'))!
  expect(direct).toBe(`/api/download/${openDownload.id}`)
  const redirect = await context.request.get(direct, { maxRedirects: 0 })
  expect([302, 307]).toContain(redirect.status())
  expect(redirect.headers().location).toContain(
    `/api/download-files/file/${openFile.filename}?release=`,
  )
  const brochure = await context.request.get(direct)
  expect(brochure.status()).toBe(200)
  expect(brochure.headers()['content-type']).toContain('application/pdf')
  expect((await context.request.get(`/api/download/${gatedDownload.id}`)).status()).toBe(404)
  await context.close()
})
