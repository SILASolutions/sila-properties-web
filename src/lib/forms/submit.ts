import type { Payload } from 'payload'

import { defaultLocale } from '@/i18n/config'
import { clientIp } from '@/lib/client-ip'
import { FORM_SUBMISSIONS, rateLimit, rateStore } from '@/lib/rate-limit'
import { releaseUrl } from '@/lib/downloads/release'
import { verifyTurnstile } from '@/lib/turnstile'

import { ATTRIBUTION_COOKIE, readAttribution, sourceOf } from './attribution'
import type { FieldError } from './rules'
import { envelopeSchema, fieldErrors, valuesSchema } from './schema'

/**
 * POST /api/forms/submit (BLUEPRINT §8.1). In order: the rate limit (5 per 10 minutes per IP),
 * the honeypot, the form's own fields (Zod), Cloudflare Turnstile, then the lead: enriched with
 * its division, page, language, first-touch UTM tags and referrer, stored, and its emails queued.
 * Validation runs before Turnstile, so a typo doesn't use up the visitor's single-use token.
 * Nothing personal is logged.
 */
export type SubmitError = 'invalid' | 'rateLimited' | 'botCheck' | 'notFound' | 'server'

export type SubmitResult =
  | { ok: true; redirect?: string; download?: { url: string; filename?: string } }
  | { ok: false; error: SubmitError; fields?: Record<string, FieldError>; retryAfter?: number }

export type SubmitDeps = {
  payload: Payload
  /** TURNSTILE_SECRET_KEY. Without one the bot check is skipped, and production logs it. */
  turnstileSecret?: string
  production: boolean
  /** Keys the rate limit's hash of the IP and signs download releases (PAYLOAD_SECRET). */
  secret: string
  fetcher?: typeof fetch
  now?: () => Date
}

const MAX_BODY = 64_000

function reply(body: SubmitResult, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } })
}

/** The path of the page it was sent from: never another site's address. */
function pathOf(page: string | undefined, origin: string) {
  if (!page) return undefined
  try {
    const url = new URL(page, origin)
    return url.origin === origin ? `${url.pathname}${url.search}`.slice(0, 500) : undefined
  } catch {
    return undefined
  }
}

const cookie = (header: string | null, name: string) =>
  header
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)

/**
 * A gated, published download's file, released for a few minutes (M10): the download is read as
 * the public reads it, its file (never public itself) by its name.
 */
async function unlock(payload: Payload, id: number, secret: string) {
  const download = await payload
    .findByID({ collection: 'downloads', id, depth: 0, overrideAccess: false })
    .catch(() => null)
  if (!download?.gated) return null
  const fileId = typeof download.file === 'object' ? download.file?.id : download.file
  const file = fileId
    ? await payload
        .findByID({ collection: 'download-files', id: fileId, depth: 0, overrideAccess: true })
        .catch(() => null)
    : null
  return file?.filename
    ? { id, url: releaseUrl(file.filename, secret), filename: file.filename }
    : null
}

export async function submitForm(request: Request, deps: SubmitDeps): Promise<Response> {
  const { payload } = deps
  const now = deps.now?.() ?? new Date()

  const body = await request.text()
  if (body.length > MAX_BODY) return reply({ ok: false, error: 'invalid' }, 413)
  let raw: unknown
  try {
    raw = JSON.parse(body)
  } catch {
    return reply({ ok: false, error: 'invalid' }, 400)
  }
  const envelope = envelopeSchema.safeParse(raw)
  if (!envelope.success) return reply({ ok: false, error: 'invalid' }, 400)
  const { form: formId, data, token, website, page, locale, download: downloadId } = envelope.data

  const ip = clientIp(request.headers)
  const limit = await rateLimit(
    rateStore(payload),
    { scope: 'forms', who: ip ?? 'unknown', secret: deps.secret },
    FORM_SUBMISSIONS,
    now.getTime(),
  )
  if (!limit.ok) {
    return reply({ ok: false, error: 'rateLimited', retryAfter: limit.retryAfter }, 429, {
      'retry-after': String(limit.retryAfter),
    })
  }

  // The honeypot: answered as if sent, and nothing is kept.
  if (website) return reply({ ok: true })

  const form = await payload
    .findByID({ collection: 'forms', id: formId, depth: 0, locale, fallbackLocale: defaultLocale })
    .catch(() => null)
  if (!form) return reply({ ok: false, error: 'notFound' }, 404)

  const values = valuesSchema(form.fields ?? []).safeParse(data)
  if (!values.success) {
    return reply({ ok: false, error: 'invalid', fields: fieldErrors(values.error) }, 422)
  }

  if (form.turnstile !== false) {
    if (deps.turnstileSecret) {
      const check = await verifyTurnstile({
        secret: deps.turnstileSecret,
        token,
        ip: ip ?? undefined,
        fetcher: deps.fetcher,
      })
      if (!check.ok) return reply({ ok: false, error: 'botCheck' }, 400)
      if (!check.checked) payload.logger.warn(`Form ${form.id}: Turnstile was unreachable.`)
    } else if (deps.production) {
      payload.logger.error(
        `Form ${form.id} asks for a bot check, but TURNSTILE_SECRET_KEY isn't set.`,
      )
    }
  }

  const download = downloadId ? await unlock(payload, downloadId, deps.secret) : null
  if (downloadId && !download) return reply({ ok: false, error: 'notFound' }, 404)

  const answers = values.data
  const text = (key: string) => {
    const value = answers[key]
    return typeof value === 'string' && value ? value : undefined
  }
  const email = text('email')
  if (!email) {
    payload.logger.error(`Form ${form.id} has no email field, so its leads can't be stored.`)
    return reply({ ok: false, error: 'server' }, 500)
  }
  const divisionSlug = text('division')
  const division = divisionSlug
    ? (
        await payload.find({
          collection: 'divisions',
          where: { slug: { equals: divisionSlug } },
          limit: 1,
          depth: 0,
        })
      ).docs[0]
    : undefined
  const consentField = (form.fields ?? []).find((field) => field.blockType === 'consent')
  const attribution = readAttribution(cookie(request.headers.get('cookie'), ATTRIBUTION_COOKIE))

  try {
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name: text('name') ?? email,
        company: text('company'),
        email,
        phone: text('phone'),
        message: text('message'),
        division: division?.id,
        sourceForm: form.id,
        download: download?.id,
        pageUrl: pathOf(page, new URL(request.url).origin),
        landingPage: attribution?.landing,
        referrer: attribution?.referrer,
        utm: attribution?.utm ?? {},
        source: sourceOf({ utm: attribution?.utm, referrer: attribution?.referrer }),
        locale,
        answers,
        consent:
          consentField && 'name' in consentField
            ? { given: answers[consentField.name] === true, at: now.toISOString(), ip }
            : undefined,
      },
    })
    await payload.jobs.queue({ task: 'notifyLead', input: { lead: lead.id, to: 'team' } })
    if (form.autoReply?.enabled) {
      await payload.jobs.queue({ task: 'notifyLead', input: { lead: lead.id, to: 'visitor' } })
    }
  } catch (error) {
    payload.logger.error({ err: error, msg: `Form ${form.id}: the lead couldn't be stored.` })
    return reply({ ok: false, error: 'server' }, 500)
  }

  return reply({
    ok: true,
    redirect: form.confirmationType === 'redirect' ? (form.redirect?.url ?? undefined) : undefined,
    download: download ? { url: download.url, filename: download.filename } : undefined,
  })
}
