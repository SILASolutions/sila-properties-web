import type { CollectionAfterChangeHook } from 'payload'

import { emit } from '@/integrations/events'

/**
 * Careers events for webhooks (BLUEPRINT §13): ids only, never personal data. HRMS adapters
 * (phase 2) subscribe to them.
 */

/** job.closed, when a job's status turns to closed (by HR, or the hourly task). */
export const emitJobClosed: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  if (doc.status === 'closed' && previousDoc?.status !== 'closed') {
    await emit(req, { type: 'job.closed', collection: 'jobs', id: doc.id })
  }
  return doc
}

/** application.created, when an application arrives. */
export const emitApplicationCreated: CollectionAfterChangeHook = async ({
  doc,
  operation,
  req,
}) => {
  if (operation === 'create') {
    await emit(req, { type: 'application.created', collection: 'applications', id: doc.id })
  }
  return doc
}
