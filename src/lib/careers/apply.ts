import { randomUUID } from 'node:crypto'

import type { Payload } from 'payload'
import { z } from 'zod'

import { defaultLocale, locales } from '@/i18n/config'
import { clientIp } from '@/lib/client-ip'
import { ATTRIBUTION_COOKIE, readAttribution } from '@/lib/forms/attribution'
import type { FieldError, InputField } from '@/lib/forms/rules'
import { fieldErrors, valuesSchema } from '@/lib/forms/schema'
import { FORM_SUBMISSIONS, rateLimit, rateStore } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'
import { openJobsWhere } from '@/payload/access/roles'

import { checkCv, type CvError, cvKind, MAX_CV_BYTES } from './cv'

/**
 * POST /api/careers/apply (BLUEPRINT §8.2), multipart: the forms pipeline's checks (rate limit,
 * honeypot, Zod with the forms' rules, Turnstile), then the CV's (a PDF or DOCX of 5 MB or less,
 * its name, declared type and own bytes agreeing). The CV goes to PrivateFiles only, under a
 * random name; the application links it, records consent and the first touch, and the applicant's
 * confirmation is queued. A job must still be open; without one it's an open application.
 */
export type ApplyError = 'invalid' | 'rateLimited' | 'botCheck' | 'jobClosed' | 'server'

export type ApplyResult =
  | { ok: true }
  | {
      ok: false
      error: ApplyError
      fields?: Record<string, FieldError | CvError>
      retryAfter?: number
    }

/** The application's fields, checked with the forms' rules (src/lib/forms/rules.ts). */
export const APPLY_FIELDS: InputField[] = [
  { blockType: 'text', name: 'name', required: true },
  { blockType: 'email', name: 'email', required: true },
  { blockType: 'text', name: 'phone' },
  { blockType: 'text', name: 'city' },
  { blockType: 'text', name: 'currentRole' },
  { blockType: 'textarea', name: 'coverNote' },
  { blockType: 'consent', name: 'consent' },
]

const optionalId = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.coerce.number().int().positive().optional(),
)

const envelopeSchema = z.object({
  job: optionalId,
  locale: z.enum(locales).default(defaultLocale),
  page: z.string().max(2000).optional(),
  token: z.string().max(4096).optional(),
  website: z.string().max(1000).optional(),
})

export type ApplyDeps = {
  payload: Payload
  turnstileSecret?: string
  production: boolean
  secret: string
  fetcher?: typeof fetch
  now?: () => Date
}

/** Room for a 5 MB CV and the fields. */
const MAX_BODY = MAX_CV_BYTES + 1024 * 1024

function reply(body: ApplyResult, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } })
}

const cookie = (header: string | null, name: string) =>
  header
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)

export async function applyForJob(request: Request, deps: ApplyDeps): Promise<Response> {
  const { payload } = deps
  const now = deps.now?.() ?? new Date()

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) {
    return reply({ ok: false, error: 'invalid', fields: { cv: 'cvSize' } }, 413)
  }
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return reply({ ok: false, error: 'invalid' }, 400)
  }
  const strings = Object.fromEntries(
    [...form.entries()].filter(([, value]) => typeof value === 'string'),
  ) as Record<string, string>

  const ip = clientIp(request.headers)
  const limit = await rateLimit(
    rateStore(payload),
    { scope: 'careers', who: ip ?? 'unknown', secret: deps.secret },
    FORM_SUBMISSIONS,
    now.getTime(),
  )
  if (!limit.ok) {
    return reply({ ok: false, error: 'rateLimited', retryAfter: limit.retryAfter }, 429, {
      'retry-after': String(limit.retryAfter),
    })
  }

  const envelope = envelopeSchema.safeParse(strings)
  if (!envelope.success) return reply({ ok: false, error: 'invalid' }, 400)
  const { job: jobId, locale, token, website } = envelope.data

  // The honeypot: answered as if sent, and nothing is kept.
  if (website) return reply({ ok: true })

  const values = valuesSchema(APPLY_FIELDS).safeParse(strings)
  const upload = form.get('cv')
  const cv = upload && typeof upload === 'object' ? upload : null
  const bytes = cv && cv.size <= MAX_CV_BYTES ? new Uint8Array(await cv.arrayBuffer()) : null
  const cvError = checkCv(cv, bytes)
  if (!values.success || cvError) {
    const fields: Record<string, FieldError | CvError> = values.success
      ? {}
      : fieldErrors(values.error)
    if (cvError) fields.cv = cvError
    return reply({ ok: false, error: 'invalid', fields }, 422)
  }

  if (deps.turnstileSecret) {
    const check = await verifyTurnstile({
      secret: deps.turnstileSecret,
      token,
      ip: ip ?? undefined,
      fetcher: deps.fetcher,
    })
    if (!check.ok) return reply({ ok: false, error: 'botCheck' }, 400)
    if (!check.checked) payload.logger.warn('Careers: Turnstile was unreachable.')
  } else if (deps.production) {
    payload.logger.error('Careers asks for a bot check, but TURNSTILE_SECRET_KEY isn’t set.')
  }

  if (jobId !== undefined) {
    const { docs } = await payload.find({
      collection: 'jobs',
      where: { and: [{ id: { equals: jobId } }, openJobsWhere(now)] },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })
    if (!docs.length) return reply({ ok: false, error: 'jobClosed' }, 409)
  }

  const answers = values.data
  const text = (key: string) => {
    const value = answers[key]
    return typeof value === 'string' && value ? value : undefined
  }
  const kind = cvKind(cv!.name, cv!.type)!
  const attribution = readAttribution(cookie(request.headers.get('cookie'), ATTRIBUTION_COOKIE))

  let fileId: number | undefined
  try {
    // A random name: an applicant's name never appears in a file's address.
    const file = await payload.create({
      collection: 'private-files',
      data: {},
      file: {
        data: Buffer.from(bytes!),
        mimetype: cv!.type,
        name: `cv-${randomUUID()}.${kind}`,
        size: cv!.size,
      },
      overrideAccess: true,
    })
    fileId = file.id
    const application = await payload.create({
      collection: 'applications',
      overrideAccess: true,
      data: {
        job: jobId,
        name: text('name')!,
        email: text('email')!,
        phone: text('phone'),
        city: text('city'),
        currentRole: text('currentRole'),
        coverNote: text('coverNote'),
        cv: file.id,
        consent: true,
        consentAt: now.toISOString(),
        consentIp: ip,
        locale,
        status: 'new',
        utm: attribution?.utm ?? {},
      },
    })
    await payload.update({
      collection: 'private-files',
      id: file.id,
      data: { owner: application.id },
      overrideAccess: true,
    })
    await payload.jobs.queue({ task: 'notifyApplication', input: { application: application.id } })
  } catch (error) {
    // The upload's own checks refused the file (a broken one that looked right): the applicant's
    // to fix, not a fault.
    const refusedFile =
      fileId === undefined &&
      (error as { data?: { errors?: { path?: string }[] } }).data?.errors?.some(
        (issue) => issue.path === 'file',
      )
    if (refusedFile) return reply({ ok: false, error: 'invalid', fields: { cv: 'cvType' } }, 422)
    payload.logger.error({ err: error, msg: 'Careers: an application couldn’t be stored.' })
    if (fileId !== undefined) {
      await payload
        .delete({ collection: 'private-files', id: fileId, overrideAccess: true })
        .catch(() => {})
    }
    return reply({ ok: false, error: 'server' }, 500)
  }
  return reply({ ok: true })
}
