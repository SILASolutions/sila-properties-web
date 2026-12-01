import config from '@payload-config'
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { ATTRIBUTION_COOKIE, encodeAttribution } from '@/lib/forms/attribution'
import { submitForm, type SubmitResult } from '@/lib/forms/submit'
import { exportLeadsCsv } from '@/payload/collections/Leads/export-csv'
import { isReleased } from '@/lib/downloads/release'
import type { Download, DownloadFile, Form, User } from '@/payload-types'

import { minimalPdf } from '../fixtures/minimal-pdf'
import { freshIp } from '../fixtures/test-ip'

/**
 * M8: /api/forms/submit end to end against the database, with Cloudflare stubbed. A lead is
 * enriched and stored, its two emails are queued and say the right things, spam is refused at
 * each gate, a gated download unlocks, and only sales sees leads.
 */
let payload: Payload
const RUN = Date.now().toString(36)
const TEAM = `int-fm-${RUN}@example.test`
const DEFAULT = `int-default-${RUN}@example.test`
const created: {
  collection: 'forms' | 'leads' | 'users' | 'downloads' | 'download-files' | 'divisions'
  id: number
}[] = []
let form: Form

const cloudflare = (success: boolean) =>
  vi.fn(async () => new Response(JSON.stringify({ success }))) as unknown as typeof fetch

async function submit(
  body: Record<string, unknown>,
  {
    ip = freshIp(),
    cookie,
    fetcher = cloudflare(true),
  }: { ip?: string; cookie?: string; fetcher?: typeof fetch } = {},
) {
  const response = await submitForm(
    new Request('http://localhost:3000/api/forms/submit', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': ip,
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify(body),
    }),
    { payload, turnstileSecret: 'test-secret', production: false, secret: 'int', fetcher },
  )
  return {
    status: response.status,
    headers: response.headers,
    json: (await response.json()) as SubmitResult,
  }
}

const valid = (extra: Record<string, unknown> = {}) => ({
  form: form.id,
  token: 'token',
  page: 'http://localhost:3000/contact',
  locale: 'en',
  data: {
    name: 'Asha Rao',
    email: `asha-${RUN}@example.test`,
    company: 'Acme',
    division: 'facilities',
    message: 'Two towers in Pune.',
    consent: true,
  },
  ...extra,
})

const leadsFor = async (email: string) =>
  (await payload.find({ collection: 'leads', where: { email: { equals: email } }, depth: 0 })).docs

beforeAll(async () => {
  payload = await getPayload({ config })
  // The division a lead's select names (the engine routes and files leads by it). The site's
  // seed has none, so the test brings its own.
  const existing = await payload.find({
    collection: 'divisions',
    where: { slug: { equals: 'facilities' } },
    limit: 1,
    depth: 0,
  })
  if (!existing.docs[0]) {
    const division = await payload.create({
      collection: 'divisions',
      data: {
        name: 'Facilities',
        shortName: 'Facilities',
        slug: 'facilities',
        cardLine: 'A division for the forms tests.',
        cardLinkLabel: 'Facilities',
        _status: 'published',
      } as never,
    })
    created.push({ collection: 'divisions', id: division.id })
  }
  const privacy = (await payload.find({ collection: 'pages', limit: 1, depth: 0 })).docs[0]
  form = await payload.create({
    collection: 'forms',
    data: {
      title: `Int form ${RUN}`,
      fields: [
        { blockType: 'text', name: 'name', label: 'Name', required: true },
        { blockType: 'text', name: 'company', label: 'Company' },
        { blockType: 'email', name: 'email', label: 'Email', required: true },
        {
          blockType: 'select',
          name: 'division',
          label: 'Division',
          options: [
            { label: 'Facilities', value: 'facilities' },
            { label: 'Careers', value: 'careers' },
          ],
        },
        { blockType: 'textarea', name: 'message', label: 'Message' },
        {
          blockType: 'consent',
          name: 'consent',
          label: 'I agree, as the {privacy} says.',
          linkLabel: 'privacy notice',
          page: privacy!.id,
        },
      ],
      confirmationType: 'message',
      routing: { rules: [{ option: 'facilities', to: [TEAM] }], to: [DEFAULT] },
      autoReply: {
        enabled: true,
        subject: 'Got it',
        body: 'Dear {name}, thanks for writing to {site}.',
      },
      turnstile: true,
    } as never,
  })
  created.push({ collection: 'forms', id: form.id })
}, 120_000)

afterAll(async () => {
  for (const email of [`asha-${RUN}@example.test`, `dl-${RUN}@example.test`]) {
    for (const lead of await leadsFor(email)) created.push({ collection: 'leads', id: lead.id })
  }
  await payload
    .delete({
      collection: 'payload-jobs',
      where: { 'input.lead': { exists: true }, taskSlug: { equals: 'notifyLead' } },
    })
    .catch(() => {})
  for (const { collection, id } of created.reverse()) {
    await payload.delete({ collection, id }).catch(() => {})
  }
})

describe('a lead', () => {
  it('is stored with its division, page, language, first touch and consent', async () => {
    const touch = encodeAttribution({
      utm: { source: 'linkedin', medium: 'social', campaign: 'launch' },
      referrer: 'https://www.linkedin.com/',
      landing: '/?utm_source=linkedin',
    })
    const ip = freshIp()
    const { status, json } = await submit(valid(), { ip, cookie: `${ATTRIBUTION_COOKIE}=${touch}` })
    expect(status).toBe(200)
    expect(json).toEqual({ ok: true })

    const [lead] = await leadsFor(`asha-${RUN}@example.test`)
    expect(lead).toMatchObject({
      name: 'Asha Rao',
      company: 'Acme',
      message: 'Two towers in Pune.',
      pageUrl: '/contact',
      landingPage: '/?utm_source=linkedin',
      referrer: 'https://www.linkedin.com/',
      utm: { source: 'linkedin', medium: 'social', campaign: 'launch' },
      source: 'linkedin',
      locale: 'en',
      status: 'new',
      consent: { given: true, ip },
    })
    const division = await payload.find({
      collection: 'divisions',
      where: { slug: { equals: 'facilities' } },
    })
    expect(lead!.division).toBe(division.docs[0]!.id)
    expect((lead!.answers as Record<string, unknown>).consent).toBe(true)
  })

  it('queues the team’s email and the auto-reply, which say the right things', async () => {
    const [lead] = await leadsFor(`asha-${RUN}@example.test`)
    const { docs: jobs } = await payload.find({
      collection: 'payload-jobs',
      where: {
        and: [{ taskSlug: { equals: 'notifyLead' } }, { 'input.lead': { equals: lead!.id } }],
      },
    })
    expect(jobs.map((job) => (job.input as { to: string }).to).sort()).toEqual(['team', 'visitor'])

    const sent = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)
    try {
      for (const job of jobs) await payload.jobs.runByID({ id: job.id })
      const messages = sent.mock.calls.map(([message]) => message as Record<string, string>)
      const team = messages.find((m) => m.to === TEAM)
      expect(team).toMatchObject({ replyTo: `asha-${RUN}@example.test` })
      expect(team!.subject).toContain('Acme (Asha Rao)')
      expect(team!.text).toContain(`/admin/collections/leads/${lead!.id}`)
      const reply = messages.find((m) => m.to === `asha-${RUN}@example.test`)
      expect(reply).toMatchObject({ subject: 'Got it' })
      expect(reply!.text).toMatch(/^Dear Asha, thanks for writing to .+\.$/)
    } finally {
      sent.mockRestore()
    }
  })
})

describe('spam', () => {
  it('a filled-in honeypot is answered as sent, and nothing is kept', async () => {
    const email = `honeypot-${RUN}@example.test`
    const { status, json } = await submit(
      valid({ website: 'https://spam.example', data: { ...valid().data, email } }),
    )
    expect(status).toBe(200)
    expect(json).toEqual({ ok: true })
    expect(await leadsFor(email)).toHaveLength(0)
  })

  it('a token Cloudflare rejects, or none, is refused', async () => {
    const email = `bot-${RUN}@example.test`
    const rejected = await submit(valid({ data: { ...valid().data, email } }), {
      fetcher: cloudflare(false),
    })
    expect(rejected.status).toBe(400)
    expect(rejected.json).toEqual({ ok: false, error: 'botCheck' })
    const missing = await submit(valid({ token: undefined, data: { ...valid().data, email } }))
    expect(missing.json).toEqual({ ok: false, error: 'botCheck' })
    expect(await leadsFor(email)).toHaveLength(0)
  })

  it('more than five from one IP in ten minutes are refused', async () => {
    const ip = freshIp()
    const bad = { form: form.id, data: {} }
    for (let i = 0; i < 5; i++) expect((await submit(bad, { ip })).status).toBe(422)
    const sixth = await submit(bad, { ip })
    expect(sixth.status).toBe(429)
    expect(sixth.json).toMatchObject({ ok: false, error: 'rateLimited' })
    expect(Number(sixth.headers.get('retry-after'))).toBeGreaterThan(0)
  })

  it('values the form doesn’t accept come back as codes per field', async () => {
    const { status, json } = await submit(
      valid({ data: { name: '', email: 'asha@', division: 'food', consent: false } }),
    )
    expect(status).toBe(422)
    expect(json).toEqual({
      ok: false,
      error: 'invalid',
      fields: { name: 'required', email: 'email', division: 'option', consent: 'consent' },
    })
  })
})

describe('a gated download', () => {
  it('unlocks through the same pipeline: a release for its file, and the lead records it', async () => {
    // A private download file, on local disk (no S3 locally).
    const pdf = Buffer.from(minimalPdf())
    const file = (await payload.create({
      collection: 'download-files',
      data: {},
      file: {
        data: pdf,
        mimetype: 'application/pdf',
        name: `brochure-${RUN}.pdf`,
        size: pdf.length,
      },
    })) as DownloadFile
    created.push({ collection: 'download-files', id: file.id })
    const download = (await payload.create({
      collection: 'downloads',
      data: {
        title: 'Brochure',
        file: file.id,
        gated: true,
        gateForm: form.id,
        _status: 'published',
      } as never,
    })) as Download
    created.push({ collection: 'downloads', id: download.id })

    const email = `dl-${RUN}@example.test`
    const { json } = await submit(
      valid({ download: download.id, data: { ...valid().data, email } }),
    )
    expect(json).toMatchObject({ ok: true, download: { filename: file.filename } })
    const url = new URL((json as { download: { url: string } }).download.url, 'http://site.test')
    expect(url.pathname).toBe(`/api/download-files/file/${file.filename}`)
    // Signed with the server's secret ('int' here), for this file only.
    expect(isReleased(file.filename!, url.searchParams.get('release'), 'int')).toBe(true)
    expect(isReleased('another.pdf', url.searchParams.get('release'), 'int')).toBe(false)
    const [lead] = await leadsFor(email)
    expect(lead!.download).toBe(download.id)
  })

  it('refuses a download that doesn’t exist, and stores no lead', async () => {
    const email = `dl-none-${RUN}@example.test`
    const { status, json } = await submit(
      valid({ download: 999_999_999, data: { ...valid().data, email } }),
    )
    expect(status).toBe(404)
    expect(json).toEqual({ ok: false, error: 'notFound' })
    expect(await leadsFor(email)).toHaveLength(0)
  })
})

describe('a form as the public reads it', () => {
  it('names the field it routes on, but never its inboxes or its auto-reply', async () => {
    const seen = await payload.findByID({ collection: 'forms', id: form.id, overrideAccess: false })
    expect(seen.routing?.field).toBe('division')
    expect(JSON.stringify(seen)).not.toContain(TEAM)
    expect(JSON.stringify(seen)).not.toContain(DEFAULT)
    // A hidden array reads as empty; a hidden field isn't there.
    expect(seen.routing?.rules ?? []).toEqual([])
    expect(seen.routing).not.toHaveProperty('to')
    expect(seen).not.toHaveProperty('autoReply')
  })
})

describe('who sees leads', () => {
  const user = async (role: 'sales' | 'editor') => {
    const doc = (await payload.create({
      collection: 'users',
      data: {
        name: `Int ${role}`,
        email: `int-${role}-${RUN}@test.local`,
        password: `Int-${RUN}-pass!`,
        roles: [role],
      },
      context: { keepRoles: true },
    })) as User
    created.push({ collection: 'users', id: doc.id })
    return doc
  }

  it('sales reads and exports them; an editor can’t', async () => {
    const sales = await user('sales')
    const editor = await user('editor')
    const read = (who: User) =>
      payload.find({ collection: 'leads', overrideAccess: false, user: who, limit: 1 })
    expect((await read(sales)).totalDocs).toBeGreaterThan(0)
    await expect(read(editor)).rejects.toThrow()

    const exportAs = async (who: User) => {
      const req = await createLocalReq({ user: { ...who, collection: 'users' } as never }, payload)
      req.query = { where: { email: { equals: `asha-${RUN}@example.test` } } }
      return exportLeadsCsv(req)
    }
    const csv = await exportAs(sales)
    expect(csv.headers.get('content-type')).toContain('text/csv')
    const text = await csv.text()
    expect(text.split('\r\n')[0]).toContain('"received","name"')
    expect(text).toContain(`asha-${RUN}@example.test`)
    expect((await exportAs(editor)).status).toBe(403)
  })
})
