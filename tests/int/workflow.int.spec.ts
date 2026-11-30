import config from '@payload-config'
import { REST_PATCH, REST_POST } from '@payloadcms/next/routes'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import type { Page, User } from '@/payload-types'

/**
 * M4 acceptance, against the real database: the review workflow, editors never publishing
 * (REST and local API), scheduled publishing through the jobs queue, the audit log, version
 * restore, and globals revalidating on publish. Everything it creates is removed afterwards.
 */

// Outside Next.js there's no cache to revalidate; record what the hooks ask for instead.
const revalidated: string[] = []
vi.mock('next/cache', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/cache')>()),
  revalidateTag: (tag: string) => {
    revalidated.push(tag)
  },
  revalidatePath: () => {},
}))

const RUN = Date.now().toString(36)
const PASSWORD = `Int-${RUN}-pass!`

let payload: Payload
let editor: User
let publisher: User
let page: Page
const created: { collection: 'users' | 'pages'; id: number }[] = []

async function makeUser(role: 'editor' | 'publisher') {
  const user = await payload.create({
    collection: 'users',
    data: {
      name: `Int ${role}`,
      email: `int-${role}-${RUN}@test.local`,
      password: PASSWORD,
      roles: [role],
    },
    context: { keepRoles: true },
  })
  created.push({ collection: 'users', id: user.id })
  return user
}

beforeAll(async () => {
  payload = await getPayload({ config })
  editor = await makeUser('editor')
  publisher = await makeUser('publisher')
})

afterAll(async () => {
  for (const { collection, id } of created.reverse()) {
    await payload.delete({ collection, id }).catch(() => {})
  }
  await payload
    .delete({
      collection: 'payload-jobs',
      where: { 'input.to': { contains: `-${RUN}@test.local` } },
    })
    .catch(() => {})
})

describe('review workflow (BLUEPRINT §7)', () => {
  it('an editor drafts a page and submits it for review; publishers are emailed', async () => {
    page = await payload.create({
      collection: 'pages',
      data: { title: `Workflow ${RUN}`, slug: `workflow-${RUN}` },
      draft: true,
      user: editor,
      overrideAccess: false,
    })
    created.push({ collection: 'pages', id: page.id })
    expect(page._status).toBe('draft')

    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { reviewStatus: 'pending' },
      draft: true,
      user: editor,
      overrideAccess: false,
    })
    const { docs: emails } = await payload.find({
      collection: 'payload-jobs',
      where: { taskSlug: { equals: 'sendEmail' } },
      sort: '-createdAt',
      limit: 50,
    })
    const recipients = emails.map((job) => (job.input as { to?: string }).to)
    expect(recipients).toContain(publisher.email)
  })

  it('an editor can never publish: the REST API answers 403', async () => {
    const { token } = await payload.login({
      collection: 'users',
      data: { email: editor.email, password: PASSWORD },
    })
    const request = new Request(`http://localhost/api/pages/${page.id}`, {
      method: 'PATCH',
      headers: { authorization: `JWT ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ _status: 'published' }),
    })
    const response = await REST_PATCH(config)(request, {
      params: Promise.resolve({ slug: ['pages', String(page.id)] }),
    })
    expect(response.status).toBe(403)
    const stored = await payload.findByID({ collection: 'pages', id: page.id })
    expect(stored._status).toBe('draft')
  })

  it('…nor through the local API, and the hook refuses it even when access is bypassed', async () => {
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { _status: 'published' },
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { _status: 'published' },
        user: editor,
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('a publisher schedules it, and the job publishes it at the scheduled time', async () => {
    revalidated.length = 0
    await payload.jobs.queue({
      task: 'schedulePublish',
      input: {
        type: 'publish',
        doc: { relationTo: 'pages', value: page.id },
        user: { relationTo: 'users', value: publisher.id },
      },
      waitUntil: new Date(Date.now() - 1000),
    })
    await payload.jobs.run({ queue: 'default' })
    const live = await payload.findByID({ collection: 'pages', id: page.id, draft: false })
    expect(live._status).toBe('published')
    expect(live.reviewStatus).toBe('none')
    // The publish revalidates the pages cache, so the site shows it on the next request.
    expect(revalidated).toContain('collection:pages')
  })

  it('every save writes an audit log row', async () => {
    const { docs } = await payload.find({
      collection: 'audit-logs',
      where: { and: [{ entity: { equals: 'pages' } }, { docId: { equals: String(page.id) } }] },
      limit: 20,
      depth: 0,
    })
    const actions = docs.map((d) => d.action)
    expect(actions).toEqual(expect.arrayContaining(['create', 'update', 'publish']))
    // Each row names who did it: the editor drafted, the scheduled job published as the publisher.
    expect(docs.find((d) => d.action === 'create')?.user).toBe(editor.id)
    expect(docs.find((d) => d.action === 'publish')?.user).toBe(publisher.id)
    // The log names fields, never their values.
    expect(docs.every((d) => !d.summary?.includes(`Workflow ${RUN}`))).toBe(true)
  })

  it('a version restores', async () => {
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { title: `Changed ${RUN}`, _status: 'published' },
      user: publisher,
      overrideAccess: false,
    })
    const { docs: versions } = await payload.findVersions({
      collection: 'pages',
      where: {
        and: [
          { parent: { equals: page.id } },
          { 'version.title': { equals: `Workflow ${RUN}` } },
          { 'version._status': { equals: 'published' } },
        ],
      },
      limit: 1,
    })
    expect(versions[0]).toBeDefined()
    await payload.restoreVersion({
      collection: 'pages',
      id: versions[0]!.id,
      user: publisher,
      overrideAccess: false,
    })
    const restored = await payload.findByID({ collection: 'pages', id: page.id, draft: true })
    expect(restored.title).toBe(`Workflow ${RUN}`)
  })
})

describe('editors only ever save drafts', () => {
  // Payload writes an update or a version restore straight to the live document unless the
  // request carries its draft flag. The admin always sends it; a REST call needn't.
  let live: Page
  let token: string

  const rest = (method: 'PATCH' | 'POST', path: string[], body: object, query = '') =>
    (method === 'PATCH' ? REST_PATCH : REST_POST)(config)(
      new Request(`http://localhost/api/${path.join('/')}${query}`, {
        method,
        headers: { authorization: `JWT ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      { params: Promise.resolve({ slug: path }) },
    )

  beforeAll(async () => {
    live = await payload.create({
      collection: 'pages',
      data: { title: `Live ${RUN}`, slug: `live-${RUN}`, _status: 'published' },
    })
    created.push({ collection: 'pages', id: live.id })
    ;({ token } = (await payload.login({
      collection: 'users',
      data: { email: editor.email, password: PASSWORD },
    })) as { token: string })
  })

  it('an edit sent without the draft flag is kept as a draft; the live page is untouched', async () => {
    await rest('PATCH', ['pages', String(live.id)], { title: `Edited ${RUN}` })
    const stored = await payload.findByID({ collection: 'pages', id: live.id })
    expect(stored._status).toBe('published')
    expect(stored.title).toBe(`Live ${RUN}`)
    const latest = await payload.findByID({ collection: 'pages', id: live.id, draft: true })
    expect(latest.title).toBe(`Edited ${RUN}`)
  })

  it('an editor can’t unpublish a page', async () => {
    await rest('PATCH', ['pages', String(live.id)], { _status: 'draft' })
    const stored = await payload.findByID({ collection: 'pages', id: live.id })
    expect(stored._status).toBe('published')
  })

  it('an editor restores a version only as a draft, never to the live page', async () => {
    await payload.update({
      collection: 'pages',
      id: live.id,
      data: { title: `Second ${RUN}`, _status: 'published' },
      user: publisher,
      overrideAccess: false,
    })
    const { docs } = await payload.findVersions({
      collection: 'pages',
      where: {
        and: [
          { parent: { equals: live.id } },
          { 'version.title': { equals: `Live ${RUN}` } },
          { 'version._status': { equals: 'published' } },
        ],
      },
      limit: 1,
    })
    expect(docs[0]).toBeDefined()
    const version = ['pages', 'versions', String(docs[0]!.id)]
    const refused = await rest('POST', version, {})
    expect(refused.status).toBe(403)
    expect((await payload.findByID({ collection: 'pages', id: live.id })).title).toBe(
      `Second ${RUN}`,
    )

    // As a draft, the restore goes ahead and leaves the live page alone.
    expect((await rest('POST', version, {}, '?draft=true')).status).toBe(200)
    expect((await payload.findByID({ collection: 'pages', id: live.id })).title).toBe(
      `Second ${RUN}`,
    )
    const latest = await payload.findByID({ collection: 'pages', id: live.id, draft: true })
    expect(latest.title).toBe(`Live ${RUN}`)
  })

  it('a global saved by an editor without the draft flag stays a draft', async () => {
    const before = await payload.findGlobal({ slug: 'footer' })
    try {
      // Marked as a draft but sent without the flag, it would replace the live footer, which
      // every visitor reads.
      await payload.updateGlobal({
        slug: 'footer',
        data: { tagline: `Draft ${RUN}`, _status: 'draft' },
        user: editor,
        overrideAccess: false,
      })
      const stored = await payload.findGlobal({ slug: 'footer' })
      expect(stored.tagline).toBe(before.tagline)
      expect(stored._status).toBe('published')
      const latest = await payload.findGlobal({ slug: 'footer', draft: true })
      expect(latest.tagline).toBe(`Draft ${RUN}`)
    } finally {
      // Leave the footer's latest version as the published one.
      await payload.updateGlobal({
        slug: 'footer',
        data: { ...before, _status: 'published' },
        user: publisher,
        overrideAccess: false,
      })
    }
  })
})

describe('globals', () => {
  it('publishing the footer revalidates it, so every page shows the change', async () => {
    const before = await payload.findGlobal({ slug: 'footer' })
    revalidated.length = 0
    const address = `Test address ${RUN}`
    await payload.updateGlobal({
      slug: 'footer',
      data: { office: { ...before.office, address }, _status: 'published' },
      user: publisher,
      overrideAccess: false,
    })
    expect((await payload.findGlobal({ slug: 'footer' })).office?.address).toBe(address)
    expect(revalidated).toContain('global:footer')
    await payload.updateGlobal({
      slug: 'footer',
      data: { office: before.office, _status: 'published' },
      user: publisher,
      overrideAccess: false,
    })
  })

  it('an editor submits the footer for review, and publishers are emailed', async () => {
    const before = await payload.findGlobal({ slug: 'footer' })
    const footer = payload.config.globals.find((global) => global.slug === 'footer')!
    try {
      await payload.updateGlobal({
        slug: 'footer',
        data: { reviewStatus: 'pending' },
        draft: true,
        user: editor,
        overrideAccess: false,
      })
      const { docs } = await payload.find({
        collection: 'payload-jobs',
        where: {
          and: [{ taskSlug: { equals: 'sendEmail' } }, { 'input.to': { equals: publisher.email } }],
        },
        sort: '-createdAt',
        limit: 10,
      })
      expect(docs.map((job) => (job.input as { subject?: string }).subject)).toContain(
        `Review requested: ${String(footer.label)}`,
      )
    } finally {
      await payload.updateGlobal({
        slug: 'footer',
        data: { ...before, reviewStatus: 'none', _status: 'published' },
        user: publisher,
        overrideAccess: false,
      })
    }
  })

  it('an editor can draft the footer but not publish it', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'footer',
        data: { tagline: `Nope ${RUN}`, _status: 'published' },
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
