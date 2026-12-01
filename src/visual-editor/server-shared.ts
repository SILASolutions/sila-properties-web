import type { SchemaField } from './fields'

/**
 * What the visual editor's server side hands the browser (ADR-0024), with nothing of the server
 * in it.
 */
export type CatalogBlock = {
  slug: string
  label: string
  group: string
  description: string
  thumbnail: string
  schema: SchemaField[]
}

export type MediaInfo = { id: number; filename: string; url: string; thumb: string; alt: string }

/** A media document as the editor shows it: its file, a thumbnail and its description. */
export const toMediaInfo = (doc: {
  id: number
  filename?: string | null
  url?: string | null
  alt?: string | null
  sizes?: unknown
}): MediaInfo => {
  const sizes = doc.sizes as Record<string, { url?: string | null } | undefined> | undefined
  const thumb = sizes?.thumbnail?.url ?? sizes?.card?.url ?? doc.url ?? ''
  return {
    id: doc.id,
    filename: doc.filename ?? '',
    url: doc.url ?? '',
    thumb,
    alt: doc.alt ?? '',
  }
}
