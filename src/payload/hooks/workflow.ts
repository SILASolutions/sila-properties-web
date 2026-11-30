import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  Forbidden,
  type GlobalAfterChangeHook,
  type GlobalBeforeChangeHook,
  type GlobalBeforeOperationHook,
  type PayloadRequest,
  type SelectField,
  type TextareaField,
} from 'payload'

import { emit } from '@/integrations/events'
import { getServerSideURL } from '@/lib/get-url'

import { canPublish, signedInField } from '../access/roles'

/**
 * The review workflow (BLUEPRINT §7): an editor saves drafts and submits them for review; a
 * publisher publishes, schedules or asks for changes. Editors can never publish: the access rules
 * refuse it, and these hooks refuse it again in case anything gets past them.
 */
export type ReviewStatus = 'none' | 'pending' | 'changesRequested'

export const reviewFields: (SelectField | TextareaField)[] = [
  {
    name: 'reviewStatus',
    type: 'select',
    defaultValue: 'none',
    access: { read: signedInField },
    options: [
      { label: 'Not submitted', value: 'none' },
      { label: 'Waiting for review', value: 'pending' },
      { label: 'Changes requested', value: 'changesRequested' },
    ],
    admin: {
      position: 'sidebar',
      description: 'Editors submit drafts for review; a publisher publishes or asks for changes.',
    },
  },
  {
    name: 'reviewNote',
    type: 'textarea',
    access: { read: signedInField },
    admin: {
      position: 'sidebar',
      description: 'What the publisher would like changed.',
      condition: (data) => data?.reviewStatus === 'changesRequested',
    },
  },
]

const publishing = (data: Record<string, unknown> | undefined) => data?._status === 'published'

/**
 * Refuses a publish from anyone who can't publish. System work (scheduled publishing runs as
 * a job, seeds use the local API) has no signed-in user and passes. A publish clears the review.
 */
function guard<T extends Record<string, unknown>>(data: T, req: PayloadRequest): T {
  if (!publishing(data)) return data
  if (req.user && !canPublish(req.user)) {
    // "Restore as draft" hands the hooks the version as it was saved (published); Payload saves
    // it as a draft afterwards.
    if (req.context?.[RESTORING_AS_DRAFT]) return data
    throw new Forbidden(req.t)
  }
  return { ...data, reviewStatus: 'none', reviewNote: null }
}

/** Set on the request while a version is restored as a draft (see draftsOnly). */
const RESTORING_AS_DRAFT = 'restoringAsDraft'

export const guardPublish: CollectionBeforeChangeHook = ({ data, req }) => guard(data, req)
export const guardGlobalPublish: GlobalBeforeChangeHook = ({ data, req }) => guard(data, req)

export const RESTORE_REFUSED =
  'Only publishers restore a version to the live site. Ask a publisher, or choose “Restore as draft” where it’s offered.'

/**
 * Only publishers change what's live. Without Payload's `draft` flag, an update or a version
 * restore writes the live document. The admin always sends the flag, but an API call needn't, and
 * then an editor could unpublish a page, put an old version back live, or put draft text into a
 * global that every visitor reads. So an editor's update is always saved as a draft, and a
 * restore without the flag is refused: Payload reads a restore's flag before this hook runs, so
 * it can't be set here. System work (no user) and publishers are untouched.
 */
function draftsOnly<A>(args: A, operation: string, req: PayloadRequest | undefined): A {
  const draft = Boolean((args as { draft?: boolean }).draft)
  if (operation === 'restoreVersion' && draft && req) req.context[RESTORING_AS_DRAFT] = true
  if (!req?.user || canPublish(req.user) || draft) return args
  if (operation === 'restoreVersion') throw new APIError(RESTORE_REFUSED, 403, null, true)
  if (operation !== 'update') return args
  return { ...args, draft: true }
}

export const keepEditorsToDrafts: CollectionBeforeOperationHook = ({ args, operation, req }) =>
  draftsOnly(args, operation, req)
export const keepEditorsToGlobalDrafts: GlobalBeforeOperationHook = ({ args, operation, req }) =>
  draftsOnly(args, operation, req)

const submitted = (doc: { reviewStatus?: unknown }, previousDoc?: { reviewStatus?: unknown }) =>
  doc.reviewStatus === 'pending' && previousDoc?.reviewStatus !== 'pending'

/** Emails every active publisher that a draft waits for their review. */
async function emailPublishers(req: PayloadRequest, title: string, kind: string, path: string) {
  try {
    const { docs: publishers } = await req.payload.find({
      collection: 'users',
      where: { and: [{ roles: { contains: 'publisher' } }, { active: { not_equals: false } }] },
      limit: 100,
      overrideAccess: true,
      req,
    })
    const by = req.user && 'name' in req.user ? String(req.user.name ?? '') : ''
    for (const publisher of publishers) {
      await req.payload.jobs.queue({
        task: 'sendEmail',
        input: {
          to: publisher.email,
          subject: `Review requested: ${title}`,
          text: `${by || 'An editor'} submitted "${title}" (${kind}) for review.\n\nOpen it in the admin: ${getServerSideURL()}${path}`,
        },
        req,
      })
    }
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Review notification failed' })
  }
}

/** Emails every publisher when an editor submits a draft for review. */
export const notifyReview: CollectionAfterChangeHook = async ({
  collection,
  doc,
  previousDoc,
  req,
}) => {
  if (!submitted(doc, previousDoc)) return doc
  await emailPublishers(
    req,
    String(doc.title ?? doc.name ?? doc.id),
    collection.labels.singular as string,
    `/admin/collections/${collection.slug}/${doc.id}`,
  )
  return doc
}

/** The same for a global (the header, the footer, UI Strings …). */
export const notifyGlobalReview: GlobalAfterChangeHook = async ({
  global,
  doc,
  previousDoc,
  req,
}) => {
  if (!submitted(doc, previousDoc)) return doc
  const label = typeof global.label === 'string' ? global.label : global.slug
  await emailPublishers(req, label, 'site-wide', `/admin/globals/${global.slug}`)
  return doc
}

/** Emits content.published for webhooks when a document goes live. */
export const emitPublished: CollectionAfterChangeHook = async ({
  collection,
  doc,
  previousDoc,
  req,
}) => {
  if (doc._status === 'published' && previousDoc?._status !== 'published') {
    await emit(req, { type: 'content.published', collection: collection.slug, id: doc.id })
  }
  return doc
}
