import { createHmac } from 'node:crypto'

import type { Payload, PayloadRequest } from 'payload'

/**
 * The event bus (BLUEPRINT §13): Payload hooks emit site events; each becomes a job that posts
 * it, HMAC-signed, to every active webhook subscribed to it. Phase 2 adapters (CRM, HRMS, chat,
 * CMMS) subscribe the same way.
 */
export const EVENT_TYPES = [
  'content.published',
  'lead.created',
  'lead.updated',
  'application.created',
  'job.closed',
] as const
export type EventType = (typeof EVENT_TYPES)[number]

export type SiteEvent = {
  type: EventType
  /** What it's about: collection and document id (never personal data). */
  collection: string
  id: string | number
  at: string
}

/** Queues one delivery job per active webhook subscribed to the event. */
export async function emit(req: PayloadRequest, event: Omit<SiteEvent, 'at'>): Promise<void> {
  const full: SiteEvent = { ...event, at: new Date().toISOString() }
  try {
    const { docs } = await req.payload.find({
      collection: 'webhooks',
      where: { and: [{ active: { equals: true } }, { events: { contains: event.type } }] },
      limit: 100,
      overrideAccess: true,
      req,
    })
    for (const hook of docs) {
      await req.payload.jobs.queue({
        task: 'deliverWebhook',
        input: { webhook: hook.id, event: full },
        req,
      })
    }
  } catch (error) {
    req.payload.logger.error({ err: error, msg: `Couldn't queue ${event.type}` })
  }
}

/** The signature header value: `sha256=<hex HMAC of the body with the webhook's secret>`. */
export const sign = (body: string, secret: string) =>
  `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`

/** Posts an event to one webhook; throws on failure so the job queue retries it. */
export async function deliver(payload: Payload, webhookId: number | string, event: SiteEvent) {
  const hook = await payload.findByID({
    collection: 'webhooks',
    id: webhookId,
    overrideAccess: true,
  })
  if (!hook.active) return
  const body = JSON.stringify(event)
  const response = await fetch(hook.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-sila-event': event.type,
      'x-sila-signature': sign(body, hook.secret),
    },
    body,
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`Webhook ${hook.id} answered ${response.status}`)
}
