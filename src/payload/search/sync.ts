import type { BeforeSync } from '@payloadcms/plugin-search/types'
import type { Field } from 'payload'

import { plainText } from '@/lib/careers/plain-text'

/**
 * What the search index keeps of a document (M10, BLUEPRINT §8.5): its title, a short excerpt,
 * its kind and its slug, in each language. /search shows them; links are worked out there.
 */
export const SEARCHED = ['pages', 'insights', 'jobs', 'projects'] as const

const text = (value: unknown, max = 280) =>
  typeof value === 'string' ? value.trim().slice(0, max) : plainText(value, max)

export const searchSync: BeforeSync = ({ collectionSlug, originalDoc, searchDoc }) => {
  const doc = originalDoc as Record<string, unknown> & { meta?: { description?: string } }
  const excerpt =
    collectionSlug === 'pages'
      ? text(doc.meta?.description)
      : collectionSlug === 'insights'
        ? text(doc.excerpt)
        : collectionSlug === 'jobs'
          ? text(doc.description)
          : text(doc.summary ?? doc.tagline)
  return {
    ...searchDoc,
    title: String(doc.title ?? doc.name ?? searchDoc.title ?? ''),
    excerpt: excerpt || undefined,
    kind: collectionSlug,
    slug: typeof doc.slug === 'string' ? doc.slug : undefined,
  }
}

export const searchFields = ({ defaultFields }: { defaultFields: Field[] }): Field[] => [
  ...defaultFields,
  { name: 'excerpt', type: 'textarea', localized: true, admin: { readOnly: true } },
  { name: 'kind', type: 'text', index: true, admin: { readOnly: true } },
  { name: 'slug', type: 'text', admin: { readOnly: true } },
]
