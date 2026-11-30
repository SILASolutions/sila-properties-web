import type { CollectionBeforeChangeHook } from 'payload'

/** Sets publishedAt on create and update when the editor hasn't set it. */
export const populatePublishedAt: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  if ((operation === 'create' || operation === 'update') && req.data && !req.data.publishedAt) {
    return { ...data, publishedAt: new Date() }
  }
  return data
}
