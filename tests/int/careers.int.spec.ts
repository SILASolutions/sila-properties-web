import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { applyForJob, type ApplyResult } from '@/lib/careers/apply'
import { ATTRIBUTION_COOKIE, encodeAttribution } from '@/lib/forms/attribution'
import type { Job, User } from '@/payload-types'

import { minimalPdf } from '../fixtures/minimal-pdf'
import { freshIp } from '../fixtures/test-ip'

/**
 * M9: /api/careers/apply against the database. A CV is stored privately under a random name and
 * linked to its application; every check refuses what it should; a closed job takes no
 * applications; only HR and super admins read CVs; the hourly task closes expired jobs.
 */
let payload: Payload
const RUN = Date.now().toString(36)
const created: { collection: 'jobs' | 'applications' | 'private-files' | 'users'; id: number }[] =
  []
let open: Job
let expired: Job

const PDF = 'application/pdf'
const pdfBytes = minimalPdf()
const pdf = (bytes: Uint8Array = pdfBytes, name = 'Asha Rao CV.pdf', type = PDF) =>
  new File([bytes], name, { type })

async function apply(
  fields: Record<string, string>,
  cv: File | null = pdf(),
  { ip = freshIp(), cookie }: { ip?: string; cookie?: string } = {},
) {
  const body = new FormData()
  for (const [key, value] of Object.entries(fields)) body.set(key, value)
  if (cv) body.set('cv', cv)
  const response = await applyForJob(
    new Request('http://localhost:3000/api/careers/apply', {
      method: 'POST',
      headers: { 'x-forwarded-for': ip, ...(cookie ? { cookie } : {}) },
      body,
    }),
    { payload, production: false, secret: 'int' },
  )
  return { status: response.status, json: (await response.json()) as ApplyResult }
}

const valid = (extra: Record<string, string> = {}) => ({
  name: 'Asha Rao',
  email: `asha-${RUN}@example.test`,
  phone: '+91 98200 00000',
  city: 'Mumbai',
  currentRole: 'Assistant Facility Manager',
  coverNote: 'Eight years on commercial campuses.',
  consent: 'on',
  locale: 'en',
  ...extra,
})

const applicationsOf = async (email: string) =>
  (
    await payload.find({
      collection: 'applications',
      where: { email: { equals: email } },
      depth: 1,
      overrideAccess: true,
    })
  ).docs

beforeAll(async () => {
  payload = await getPayload({ config })
  const job = (data: Record<string, unknown>) =>
    payload.create({ collection: 'jobs', data: data as never, overrideAccess: true })
  open = await job({
    title: `Int open role ${RUN}`,
    slug: `int-open-${RUN}`,
    status: 'open',
    city: 'Mumbai',
    type: 'full-time',
  })
  expired = await job({
    title: `Int expired role ${RUN}`,
    slug: `int-expired-${RUN}`,
    status: 'open',
    closingDate: '2020-01-31T12:00:00.000Z',
  })
  created.push({ collection: 'jobs', id: open.id }, { collection: 'jobs', id: expired.id })
}, 120_000)

afterAll(async () => {
  const { docs } = await payload.find({
    collection: 'applications',
    where: { email: { contains: `-${RUN}@example.test` } },
    overrideAccess: true,
    depth: 0,
  })
  for (const application of docs) {
    if (application.cv) {
      const id = typeof application.cv === 'object' ? application.cv.id : application.cv
      created.push({ collection: 'private-files', id })
    }
    created.push({ collection: 'applications', id: application.id })
  }
  await payload
    .delete({ collection: 'payload-jobs', where: { taskSlug: { equals: 'notifyApplication' } } })
    .catch(() => {})
  for (const { collection, id } of created.reverse()) {
    await payload.delete({ collection, id, overrideAccess: true }).catch(() => {})
  }
})

describe('an application', () => {
  it('stores the CV privately under a random name, linked to the application', async () => {
    const touch = encodeAttribution({ utm: { source: 'naukri', campaign: 'fm' } })
    const ip = freshIp()
    const { status, json } = await apply(valid({ job: String(open.id) }), pdf(), {
      ip,
      cookie: `${ATTRIBUTION_COOKIE}=${touch}`,
    })
    expect(status).toBe(200)
    expect(json).toEqual({ ok: true })

    const [application] = await applicationsOf(`asha-${RUN}@example.test`)
    expect(application).toMatchObject({
      name: 'Asha Rao',
      city: 'Mumbai',
      currentRole: 'Assistant Facility Manager',
      status: 'new',
      consent: true,
      consentIp: ip,
      locale: 'en',
      utm: { source: 'naukri', campaign: 'fm' },
    })
    expect((application!.job as Job).id).toBe(open.id)
    expect(application!.consentAt).toBeTruthy()
    const file = application!.cv as { id: number; filename: string; owner: unknown }
    expect(file.filename).toMatch(/^cv-[0-9a-f-]{36}\.pdf$/)
    const stored = await payload.findByID({
      collection: 'private-files',
      id: file.id,
      overrideAccess: true,
      depth: 0,
    })
    expect(stored.owner).toBe(application!.id)
  })

  it('queues the applicant’s confirmation', async () => {
    const [application] = await applicationsOf(`asha-${RUN}@example.test`)
    const { docs: jobs } = await payload.find({
      collection: 'payload-jobs',
      where: {
        and: [
          { taskSlug: { equals: 'notifyApplication' } },
          { 'input.application': { equals: application!.id } },
        ],
      },
    })
    expect(jobs).toHaveLength(1)
    const sent = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)
    try {
      await payload.jobs.runByID({ id: jobs[0]!.id })
      const [message] = sent.mock.calls[0] as [Record<string, string>]
      expect(message.to).toBe(`asha-${RUN}@example.test`)
      // The words from Module Strings, with the role's title and the applicant's first name.
      expect(message.text).toContain('Asha')
      expect(message.text).toContain(`Int open role ${RUN}`)
    } finally {
      sent.mockRestore()
    }
  })
})

describe('what an application is refused for', () => {
  it('a missing CV, one of another kind (whatever its name says), or one over 5 MB', async () => {
    const codes = async (cv: File | null) => {
      const { status, json } = await apply(valid({ email: `cv-${RUN}@example.test` }), cv)
      expect(status).toBe(422)
      return json.ok ? null : json.fields?.cv
    }
    expect(await codes(null)).toBe('cvRequired')
    const exe = new TextEncoder().encode('MZ\u0090\u0000 a program')
    expect(await codes(pdf(exe))).toBe('cvType')
    expect(await codes(pdf(pdfBytes, 'cv.png', 'image/png'))).toBe('cvType')
    expect(await codes(pdf(new Uint8Array(5 * 1024 * 1024 + 1)))).toBe('cvSize')
    expect(await applicationsOf(`cv-${RUN}@example.test`)).toHaveLength(0)
  })

  it('fields the forms’ rules refuse, as codes', async () => {
    const { status, json } = await apply({ name: '', email: 'asha@', consent: '' })
    expect(status).toBe(422)
    expect(json).toMatchObject({
      ok: false,
      error: 'invalid',
      fields: { name: 'required', email: 'email', consent: 'consent' },
    })
  })

  it('a role that has closed, leaving no file behind', async () => {
    const before = (await payload.count({ collection: 'private-files', overrideAccess: true }))
      .totalDocs
    const { status, json } = await apply(
      valid({ job: String(expired.id), email: `closed-${RUN}@example.test` }),
    )
    expect(status).toBe(409)
    expect(json).toEqual({ ok: false, error: 'jobClosed' })
    expect(
      (await payload.count({ collection: 'private-files', overrideAccess: true })).totalDocs,
    ).toBe(before)
  })

  it('a filled-in honeypot (answered as sent, nothing kept), and floods', async () => {
    const { json } = await apply(valid({ website: 'x', email: `bot-${RUN}@example.test` }))
    expect(json).toEqual({ ok: true })
    expect(await applicationsOf(`bot-${RUN}@example.test`)).toHaveLength(0)

    const ip = freshIp()
    for (let i = 0; i < 5; i++) expect((await apply({}, null, { ip })).status).toBe(422)
    expect((await apply({}, null, { ip })).status).toBe(429)
  })
})

describe('who reads CVs', () => {
  it('HR and super admins; not an editor, nor anyone signed out', async () => {
    const user = async (role: 'hr' | 'editor') => {
      const doc = (await payload.create({
        collection: 'users',
        data: {
          name: `Int ${role}`,
          email: `int-careers-${role}-${RUN}@test.local`,
          password: `Int-${RUN}-pass!`,
          roles: [role],
        },
        context: { keepRoles: true },
      })) as User
      created.push({ collection: 'users', id: doc.id })
      return doc
    }
    const [application] = await applicationsOf(`asha-${RUN}@example.test`)
    const id = (application!.cv as { id: number }).id
    const read = (who?: User) =>
      payload.findByID({
        collection: 'private-files',
        id,
        overrideAccess: false,
        user: who,
        depth: 0,
      })
    await expect(read(await user('hr'))).resolves.toMatchObject({ id })
    await expect(read(await user('editor'))).rejects.toThrow()
    await expect(read()).rejects.toThrow()
  })
})

describe('closing dates', () => {
  it('hide an expired job from the public at once, and the hourly task closes it', async () => {
    const publicJobs = await payload.find({
      collection: 'jobs',
      where: { id: { in: [open.id, expired.id] } },
      overrideAccess: false,
    })
    expect(publicJobs.docs.map((job) => job.id)).toEqual([open.id])

    const queued = await payload.jobs.queue({ task: 'closeExpiredJobs', input: {} })
    await payload.jobs.runByID({ id: queued.id })
    const after = await payload.findByID({
      collection: 'jobs',
      id: expired.id,
      overrideAccess: true,
    })
    expect(after.status).toBe('closed')
    const stillOpen = await payload.findByID({
      collection: 'jobs',
      id: open.id,
      overrideAccess: true,
    })
    expect(stillOpen.status).toBe('open')
  })
})
