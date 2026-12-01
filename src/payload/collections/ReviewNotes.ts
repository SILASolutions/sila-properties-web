import type {
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionConfig,
} from 'payload'

import { publisherField, reviewNotesAccess } from '../access/roles'

/**
 * Who wrote it, and who marked it done and when, come from the server only: whatever a request
 * sends for them is replaced.
 */
const stamp: CollectionBeforeChangeHook = ({ data, operation, originalDoc, req }) => {
  const was = (originalDoc ?? {}) as {
    author?: unknown
    resolved?: boolean | null
    resolvedBy?: unknown
    resolvedAt?: string | null
  }
  const resolved = 'resolved' in data ? Boolean(data.resolved) : Boolean(was.resolved)
  const toggled = operation === 'create' ? resolved : resolved !== Boolean(was.resolved)
  return {
    ...data,
    author: operation === 'create' ? (req.user?.id ?? null) : was.author,
    resolved,
    resolvedBy: toggled ? (resolved ? (req.user?.id ?? null) : null) : (was.resolvedBy ?? null),
    resolvedAt: toggled ? (resolved ? new Date().toISOString() : null) : (was.resolvedAt ?? null),
  }
}

/** A page's notes go with it: a note always belongs to a page. */
export const deletePageNotes: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({
    collection: 'review-notes',
    where: { page: { equals: id } },
    overrideAccess: true,
    req,
  })
}

/**
 * Review notes (ADR-0027): a publisher pins a note to a page's section, or to the whole page, for
 * the editors who change it. Editors read them and mark them done; they're kept, done or not, as
 * a record of the review. Changed in the visual editor, so they're hidden from the admin's menu.
 * Staff text: not on the site, and not per language.
 */
export const ReviewNotes: CollectionConfig = {
  slug: 'review-notes',
  labels: { singular: 'Review note', plural: 'Review notes' },
  access: reviewNotesAccess(),
  // Never open in the form: no lock to take.
  lockDocuments: false,
  admin: {
    hidden: true,
    useAsTitle: 'body',
    group: 'Content',
    defaultColumns: ['body', 'page', 'resolved', 'createdAt'],
  },
  hooks: { beforeChange: [stamp] },
  fields: [
    { name: 'page', type: 'relationship', relationTo: 'pages', required: true, index: true },
    {
      // The section's block id; empty for a note on the whole page.
      name: 'section',
      type: 'text',
      index: true,
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 2000,
      // What a publisher wrote stays as they wrote it.
      access: { update: publisherField },
    },
    // Set by the server (stamp).
    { name: 'author', type: 'relationship', relationTo: 'users' },
    { name: 'resolved', type: 'checkbox', defaultValue: false, index: true },
    { name: 'resolvedBy', type: 'relationship', relationTo: 'users' },
    { name: 'resolvedAt', type: 'date' },
  ],
}
