import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionAfterLoginHook,
  CollectionAfterLogoutHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { clientIp as ipOf } from '@/lib/client-ip'

/**
 * The audit log (BLUEPRINT §7): every create, update, publish and delete on every collection
 * and global, every login and logout, and exports of personal data (by count). It records which
 * fields changed, never their values, so no personal data reaches the log (CLAUDE.md API rules).
 */
export const AUDIT_LOGS = 'audit-logs'

type Action = 'create' | 'update' | 'publish' | 'delete' | 'login' | 'logout' | 'export'

/** Fields that change on every save and say nothing about the edit. */
const NOISE = new Set(['updatedAt', 'createdAt', 'id', '_status', 'publishedAt', 'sizes'])

/** Names of the top-level fields whose values differ. */
export function changedFields(
  doc: Record<string, unknown> | undefined,
  previous: Record<string, unknown> | undefined,
): string[] {
  if (!doc) return []
  const keys = new Set([...Object.keys(doc), ...Object.keys(previous ?? {})])
  return [...keys]
    .filter((key) => !NOISE.has(key))
    .filter((key) => JSON.stringify(doc[key]) !== JSON.stringify(previous?.[key]))
    .sort()
}

/** Autosaves (every keystroke in live preview) aren't edits worth logging. */
const isAutosave = (req: PayloadRequest) =>
  String((req.query as Record<string, unknown> | undefined)?.autosave) === 'true'

const clientIp = (req: PayloadRequest): string | null => (req.headers ? ipOf(req.headers) : null)

export async function recordAudit(
  req: PayloadRequest,
  entry: { action: Action; entity: string; docId?: string | number; summary?: string },
) {
  try {
    await req.payload.create({
      collection: AUDIT_LOGS,
      data: {
        action: entry.action,
        entity: entry.entity,
        docId: entry.docId === undefined ? undefined : String(entry.docId),
        summary: entry.summary?.slice(0, 500),
        user: req.user?.id,
        ip: clientIp(req),
      },
      overrideAccess: true,
      // Same request, so the entry commits or rolls back with the change. No context flag: a
      // flag set here would stay on the shared request and silence its later entries.
      req,
    })
  } catch (error) {
    // The log must never block an edit; report and carry on.
    req.payload.logger.error({ err: error, msg: 'Audit log write failed' })
  }
}

export const auditCollectionChange: CollectionAfterChangeHook = async ({
  collection,
  doc,
  previousDoc,
  operation,
  req,
}) => {
  if (collection.slug === AUDIT_LOGS || isAutosave(req)) return doc
  const published =
    (doc as { _status?: string })._status === 'published' &&
    (previousDoc as { _status?: string } | undefined)?._status !== 'published'
  const fields = operation === 'create' ? [] : changedFields(doc, previousDoc)
  await recordAudit(req, {
    action: operation === 'create' ? 'create' : published ? 'publish' : 'update',
    entity: collection.slug,
    docId: doc.id,
    summary: fields.length ? `Changed: ${fields.join(', ')}` : undefined,
  })
  return doc
}

export const auditCollectionDelete: CollectionAfterDeleteHook = async ({
  collection,
  doc,
  req,
}) => {
  if (collection.slug === AUDIT_LOGS) return doc
  await recordAudit(req, { action: 'delete', entity: collection.slug, docId: doc?.id })
  return doc
}

export const auditGlobalChange: GlobalAfterChangeHook = async ({
  global,
  doc,
  previousDoc,
  req,
}) => {
  if (isAutosave(req)) return doc
  const published =
    (doc as { _status?: string })._status === 'published' &&
    (previousDoc as { _status?: string } | undefined)?._status !== 'published'
  const fields = changedFields(doc, previousDoc)
  await recordAudit(req, {
    action: published ? 'publish' : 'update',
    entity: `global:${global.slug}`,
    summary: fields.length ? `Changed: ${fields.join(', ')}` : undefined,
  })
  return doc
}

export const auditLogin: CollectionAfterLoginHook = async ({ req, user }) => {
  await recordAudit({ ...req, user } as PayloadRequest, {
    action: 'login',
    entity: 'users',
    docId: user.id,
  })
  return user
}

export const auditLogout: CollectionAfterLogoutHook = async ({ req }) => {
  await recordAudit(req, { action: 'logout', entity: 'users', docId: req.user?.id })
}
