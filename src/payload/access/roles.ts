import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

import { isReleased } from '@/lib/downloads/release'

/**
 * Roles (BLUEPRINT §7). Every role check in the app goes through these helpers; collections
 * never test roles inline (CLAUDE.md Payload rules).
 * - superAdmin: everything, including users, settings, the audit log and deletes.
 * - publisher: edits, publishes, schedules, unpublishes and restores content.
 * - editor: creates and edits drafts, submits them for review; can never publish.
 * - hr: jobs and applications; reads content.
 * - sales: leads, form submissions and downloads; reads content.
 */
export const ROLES = ['superAdmin', 'publisher', 'editor', 'hr', 'sales'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = PayloadRequest['user'] | null | undefined

const rolesOf = (user: MaybeUser): Role[] =>
  ((user as { roles?: Role[] | null } | null | undefined)?.roles ?? []) as Role[]

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  rolesOf(user).some((role) => roles.includes(role))

export const isSuperAdmin = (user: MaybeUser) => hasRole(user, 'superAdmin')
export const canPublish = (user: MaybeUser) => hasRole(user, 'superAdmin', 'publisher')
export const canEditContent = (user: MaybeUser) =>
  hasRole(user, 'superAdmin', 'publisher', 'editor')

/** The divisions an editor is limited to; empty means no limit. */
const divisionsOf = (user: MaybeUser): (number | string)[] =>
  (
    (user as { divisions?: (number | string | { id: number | string })[] | null } | null)
      ?.divisions ?? []
  ).map((d) => (typeof d === 'object' ? d.id : d))

// ---------- access functions ----------

export const superAdminOnly: Access = ({ req: { user } }) => isSuperAdmin(user)
export const signedIn: Access = ({ req: { user } }) => Boolean(user)
export const nobody: Access = () => false

/** Public visitors see published documents; anyone signed in sees drafts too. */
export const publishedOrSignedIn: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } }

/**
 * Content collections (pages, insights, divisions, stats …): editors, publishers and super
 * admins create and edit; only publishers and super admins publish or delete. Pass the field
 * that holds a document's divisions to limit division-scoped editors to their own.
 */
export function contentAccess(options: { divisionField?: string } = {}) {
  const scope = (user: MaybeUser): boolean | Where => {
    const divisions = divisionsOf(user)
    if (!options.divisionField || divisions.length === 0) return true
    return { [options.divisionField]: { in: divisions } }
  }
  const create: Access = ({ req: { user }, data }) => {
    if (canPublish(user)) return true
    if (!hasRole(user, 'editor')) return false
    return (data as { _status?: string } | undefined)?._status !== 'published'
  }
  const update: Access = ({ req: { user }, data }) => {
    if (canPublish(user)) return true
    if (!hasRole(user, 'editor')) return false
    // Editors may never publish: refusing an update that publishes also hides the Publish
    // button in the admin, which asks exactly this question.
    if ((data as { _status?: string } | undefined)?._status === 'published') return false
    return scope(user)
  }
  const remove: Access = ({ req: { user } }) => canPublish(user)
  return {
    create,
    read: publishedOrSignedIn,
    update,
    delete: remove,
    readVersions: (({ req: { user } }) => canEditContent(user)) as Access,
  }
}

/** Collections without drafts that only content roles edit (sectors, milestones …). */
export function referenceAccess() {
  const edit: Access = ({ req: { user } }) => canEditContent(user)
  return {
    create: edit,
    read: (() => true) as Access,
    update: edit,
    delete: (({ req: { user } }) => canPublish(user)) as Access,
  }
}

/** Collections owned by a functional role (jobs and applications: hr; leads: sales). */
export function roleAccess(role: Role, options: { publicRead?: boolean } = {}) {
  const allowed: Access = ({ req: { user } }) => hasRole(user, 'superAdmin', role)
  return {
    create: allowed,
    read: options.publicRead ? publishedOrSignedIn : allowed,
    update: allowed,
    delete: (({ req: { user } }) => isSuperAdmin(user)) as Access,
  }
}

/**
 * Review notes (ADR-0027): publishers pin them; everyone who changes content reads them and marks
 * them done; publishers delete them. Never public.
 */
export function reviewNotesAccess() {
  const content: Access = ({ req: { user } }) => canEditContent(user)
  const publishers: Access = ({ req: { user } }) => canPublish(user)
  return { create: publishers, read: content, update: content, delete: publishers }
}

/** Field-level: only publishers and super admins change this field (a review note's words). */
export const publisherField: FieldAccess = ({ req: { user } }) => canPublish(user)

/** Field-level: only super admins change this field (e.g. a user's roles). */
export const superAdminField: FieldAccess = ({ req: { user } }) => isSuperAdmin(user)

/** Field-level: internal fields (review notes, a figure's source) stay out of the public API. */
export const signedInField: FieldAccess = ({ req: { user } }) => Boolean(user)

/** Field-level: a form's inboxes and auto-reply, for sales and super admins only. */
export const salesField: FieldAccess = ({ req: { user } }) => hasRole(user, 'superAdmin', 'sales')

/**
 * The start of today in India: a job's closing date is open through the end of that day (M9).
 * Dates sort as ISO strings.
 */
export function closingCutoff(now = new Date()): string {
  const india = new Date(now.getTime() + 330 * 60_000)
  india.setUTCHours(0, 0, 0, 0)
  return new Date(india.getTime() - 330 * 60_000).toISOString()
}

/** Jobs the public sees: open, and not past their closing date (BLUEPRINT §8.2). */
export const openJobsWhere = (now = new Date()): Where => ({
  and: [
    { status: { equals: 'open' } },
    {
      or: [
        { closingDate: { exists: false } },
        { closingDate: { greater_than_equal: closingCutoff(now) } },
      ],
    },
  ],
})

/** HR and super admins read every job; everyone else, the open ones. */
export const openJobsOrHr: Access = ({ req: { user } }) =>
  hasRole(user, 'superAdmin', 'hr') ? true : openJobsWhere()

/**
 * A download's file (M10): content editors read them all; anyone else only through Payload's
 * file route, with a release token for that file (src/lib/downloads/release.ts).
 */
export const releasedFileOrEditor: Access = ({ req, data, isReadingStaticFile }) => {
  if (canEditContent(req.user)) return true
  if (!isReadingStaticFile) return false
  const filename = (data as { filename?: string } | undefined)?.filename ?? ''
  return isReleased(filename, req.query?.release, process.env.PAYLOAD_SECRET ?? '')
}

/** Editors, publishers and super admins. */
export const contentEditors: Access = ({ req: { user } }) => canEditContent(user)

/** Publishers and super admins. */
export const publishers: Access = ({ req: { user } }) => canPublish(user)
