import { type APIRequestContext, expect, test } from '@playwright/test'

import { fromTheSite } from './from-the-site'
import { localPayload } from './payload'

/**
 * Admin → Redirects (BLUEPRINT §8.6): a redirect takes visitors from an old address to its page
 * at once, for good (308), and stops as soon as it's deleted (ADR-0019). A page it points to is
 * reached at its full path; a project, job or insight that's gone can be redirected too.
 */
test.describe.configure({ timeout: 180_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `Redirect-${RUN}-pass!`

type To =
  | { type: 'reference'; reference: { relationTo: 'pages'; value: number } }
  | { type: 'custom'; url: string }

test('redirects send old addresses on for good, to full paths, and stop once deleted', async ({
  playwright,
  baseURL,
}) => {
  const cms = await localPayload()
  const publisher = await cms.create({
    collection: 'users',
    data: {
      name: `Redirects ${RUN}`,
      email: `redirects-${RUN}@test.local`,
      password: PASSWORD,
      roles: ['publisher'],
    },
    context: { keepRoles: true },
  })
  const api: APIRequestContext = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: fromTheSite(baseURL),
  })
  const made: number[] = []
  const redirect = async (from: string, to: To) => {
    const response = await api.post('/api/redirects', { data: { from, to } })
    expect(response.ok(), await response.text()).toBe(true)
    const { id } = ((await response.json()) as { doc: { id: number } }).doc
    made.push(id)
    return id
  }
  const pageId = async (slug: string) =>
    (await cms.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1 })).docs[0]!
      .id
  const sent = async (from: string) => {
    const response = await api.get(from, { maxRedirects: 0 })
    return { status: response.status(), location: response.headers().location ?? '' }
  }
  try {
    const login = await api.post('/api/users/login', {
      data: { email: publisher.email, password: PASSWORD },
    })
    expect(login.ok()).toBe(true)

    // An old website's page, to a page: permanent, and gone once deleted.
    const old = `/old-${RUN}.html`
    const id = await redirect(old, {
      type: 'reference',
      reference: { relationTo: 'pages', value: await pageId('about') },
    })
    expect(await sent(old)).toEqual({ status: 308, location: expect.stringMatching(/\/about$/) })
    expect((await api.delete(`/api/redirects/${id}`)).ok()).toBe(true)
    made.splice(made.indexOf(id), 1)
    expect((await sent(old)).status).toBe(404)

    // A page under another one is reached at its full path.
    const nested = `/old-${RUN}-facilities`
    await redirect(nested, {
      type: 'reference',
      reference: { relationTo: 'pages', value: await pageId('facilities') },
    })
    expect((await sent(nested)).location).toMatch(/\/services\/facilities$/)

    // A project that's gone (renamed, say) goes on to its new address.
    const project = `/projects/old-${RUN}`
    await redirect(project, { type: 'custom', url: '/projects/altimus-mumbai' })
    expect(await sent(project)).toEqual({
      status: 308,
      location: expect.stringMatching(/\/projects\/altimus-mumbai$/),
    })

    // A redirect to its own address is ignored, not a loop.
    const loop = `/loop-${RUN}`
    await redirect(loop, { type: 'custom', url: loop })
    expect((await sent(loop)).status).toBe(404)
  } finally {
    for (const id of made) await cms.delete({ collection: 'redirects', id }).catch(() => {})
    await api.dispose()
    await cms.delete({ collection: 'users', id: publisher.id }).catch(() => {})
  }
})
