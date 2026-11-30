import type { CollectionAfterChangeHook, CollectionBeforeChangeHook } from 'payload'

import { emit } from '@/integrations/events'
import { sourceOf } from '@/lib/forms/attribution'

/** A lead's source, worked out from its UTM tags and referrer when it has none. */
export const setSource: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data?.source || originalDoc?.source) return data
  return {
    ...data,
    source: sourceOf({ utm: data?.utm, referrer: data?.referrer }),
  }
}

/** lead.created and lead.updated for webhooks (BLUEPRINT §13): ids only, never personal data. */
export const emitLeadEvents: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  await emit(req, {
    type: operation === 'create' ? 'lead.created' : 'lead.updated',
    collection: 'leads',
    id: doc.id,
  })
  return doc
}
