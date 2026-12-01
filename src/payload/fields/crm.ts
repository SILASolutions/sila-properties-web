import type { ArrayField, CollectionBeforeChangeHook, GroupField } from 'payload'

/**
 * Fields leads and applications share (BLUEPRINT §8.1, §8.2): internal notes, each stamped with
 * who wrote it and when, and the visit's UTM tags.
 */
export const notesField: ArrayField = {
  name: 'notes',
  type: 'array',
  labels: { singular: 'Note', plural: 'Notes' },
  admin: { description: 'Internal notes, newest last. The timeline above shows them in order.' },
  fields: [
    { name: 'note', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'author',
          type: 'relationship',
          relationTo: 'users',
          admin: { readOnly: true, width: '50%' },
        },
        { name: 'at', type: 'date', admin: { readOnly: true, width: '50%' } },
      ],
    },
  ],
}

/** Stamps new notes with their author and time. */
export const stampNotes: CollectionBeforeChangeHook = ({ data, req }) => {
  if (!Array.isArray(data?.notes)) return data
  return {
    ...data,
    notes: data.notes.map((note: { author?: unknown; at?: string | null }) => ({
      ...note,
      author: note.author ?? req.user?.id,
      at: note.at ?? new Date().toISOString(),
    })),
  }
}

export const utmField: GroupField = {
  name: 'utm',
  type: 'group',
  label: 'UTM',
  admin: { description: 'From the visit’s first landing that carried them (90 days).' },
  fields: [
    {
      type: 'row',
      fields: ['source', 'medium', 'campaign', 'term', 'content'].map((name) => ({
        name,
        type: 'text' as const,
        admin: { readOnly: true, width: '20%' },
      })),
    },
  ],
}
