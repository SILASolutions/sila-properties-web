import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { submitForm } from '@/lib/forms/submit'
import type { Form, Lead } from '@/payload-types'

import { freshIp } from '../fixtures/test-ip'

/**
 * M6 (ADR-0006): the design's enquiry, end to end against the database. The project chosen, who
 * they are and the visit date land on the lead's own fields, and the team's email goes to the
 * inboxes of the project's rule.
 */
let payload: Payload
const RUN = Date.now().toString(36)
const PROJECT_TEAM = `int-ic-${RUN}@example.test`
const DEFAULT = `int-sales-${RUN}@example.test`
const EMAIL = `visit-${RUN}@example.test`
const created: { collection: 'forms' | 'leads'; id: number }[] = []
let form: Form

const cloudflare = vi.fn(
  async () => new Response(JSON.stringify({ success: true })),
) as unknown as typeof fetch

async function submit(data: Record<string, unknown>) {
  const response = await submitForm(
    new Request('http://localhost:3000/api/forms/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': freshIp() },
      body: JSON.stringify({
        form: form.id,
        token: 'token',
        page: 'http://localhost:3000/projects/inner-circle',
        locale: 'en',
        data,
      }),
    }),
    {
      payload,
      turnstileSecret: 'test-secret',
      production: false,
      secret: 'int',
      fetcher: cloudflare,
    },
  )
  return response.status
}

beforeAll(async () => {
  payload = await getPayload({ config })
  form = await payload.create({
    collection: 'forms',
    data: {
      title: `Int enquiry ${RUN}`,
      fields: [
        { blockType: 'text', name: 'name', label: 'Full name', required: true },
        { blockType: 'email', name: 'email', label: 'Email address', required: true },
        { blockType: 'text', name: 'phone', label: 'Phone number' },
        {
          blockType: 'select',
          name: 'iAm',
          label: 'I am a',
          options: [
            { label: 'Home buyer', value: 'home-buyer' },
            { label: 'Investor', value: 'investor' },
          ],
        },
        {
          blockType: 'select',
          name: 'project',
          label: 'Select your project',
          options: [
            { label: 'Inner Circle', value: 'inner-circle' },
            { label: 'Shubham', value: 'shubham' },
          ],
        },
        { blockType: 'text', name: 'visitDate', label: 'Preferred visit date' },
        { blockType: 'textarea', name: 'message', label: 'Message' },
      ],
      confirmationType: 'redirect',
      redirect: { url: '/thank-you' },
      routing: {
        field: 'project',
        rules: [{ option: 'inner-circle', to: [PROJECT_TEAM] }],
        to: [DEFAULT],
      },
      turnstile: true,
    } as never,
  })
  created.push({ collection: 'forms', id: form.id })
}, 120_000)

afterAll(async () => {
  const { docs } = await payload.find({ collection: 'leads', where: { email: { equals: EMAIL } } })
  for (const lead of docs) created.push({ collection: 'leads', id: lead.id })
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

describe('an enquiry', () => {
  it('stores the project, who they are and the visit date on the lead', async () => {
    expect(
      await submit({
        name: 'Meera Shah',
        email: EMAIL,
        phone: '+91 98200 00000',
        iAm: 'investor',
        project: 'inner-circle',
        visitDate: '05 / 01 / 2027',
        message: 'A weekend visit, please.',
      }),
    ).toBe(200)
    const { docs } = await payload.find({
      collection: 'leads',
      where: { email: { equals: EMAIL } },
      depth: 1,
    })
    const lead = docs[0] as Lead
    expect(typeof lead.project === 'object' ? lead.project?.slug : null).toBe('inner-circle')
    expect(lead.profile).toBe('investor')
    expect(lead.visitDate?.slice(0, 10)).toBe('2027-01-05')
  })

  it('emails the inboxes of the project’s rule', async () => {
    const { docs: leads } = await payload.find({
      collection: 'leads',
      where: { email: { equals: EMAIL } },
      depth: 0,
    })
    const { docs: jobs } = await payload.find({
      collection: 'payload-jobs',
      where: {
        and: [
          { taskSlug: { equals: 'notifyLead' } },
          { 'input.lead': { equals: leads[0]!.id } },
          { 'input.to': { equals: 'team' } },
        ],
      },
    })
    const sent = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)
    try {
      for (const job of jobs) await payload.jobs.runByID({ id: job.id })
      const to = sent.mock.calls.map(([message]) => (message as { to: string }).to)
      expect(to).toContain(PROJECT_TEAM)
      expect(to).not.toContain(DEFAULT)
    } finally {
      sent.mockRestore()
    }
  })
})
