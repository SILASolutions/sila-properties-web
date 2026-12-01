import type { Block, Field, Payload } from 'payload'

import { BLOCK_SAMPLES } from '@/blocks/samples'
import { type SeedRefs, toInput } from '@/seed/to-input'

import { type SchemaField, toSchema } from './fields'
import { type CatalogBlock, type MediaInfo, toMediaInfo } from './server-shared'

export type { CatalogBlock, MediaInfo }

/**
 * What the visual editor needs from the server (ADR-0024): every kind of section a page can
 * have, with its picture, words and schema; a filled-in start for each, from the kitchen sink's
 * samples, so a new section shows something to click and change; and the pictures in use.
 */

type LayoutBlock = Record<string, unknown> & { blockType: string }

/** The Pages collection's page builder: its `layout` blocks field. */
function layoutBlocks(fields: readonly Field[]): Block[] {
  for (const field of fields) {
    if (field.type === 'blocks' && field.name === 'layout') {
      return field.blocks.filter((b): b is Block => typeof b !== 'string')
    }
    const inner =
      field.type === 'tabs'
        ? field.tabs.flatMap((tab) => tab.fields)
        : 'fields' in field && Array.isArray(field.fields)
          ? (field.fields as Field[])
          : []
    const found = layoutBlocks(inner)
    if (found.length) return found
  }
  return []
}

const descriptionOf = (block: Block): string => {
  for (const field of block.fields) {
    if ('name' in field && field.name === 'blockIntro') {
      const text = (field.admin as { custom?: { description?: unknown } } | undefined)?.custom
        ?.description
      if (typeof text === 'string') return text
    }
  }
  return ''
}

export function blockCatalog(payload: Payload): CatalogBlock[] {
  const blocks = layoutBlocks(payload.collections.pages.config.fields)
  return blocks.map((block) => ({
    slug: block.slug,
    label: typeof block.labels?.singular === 'string' ? block.labels.singular : block.slug,
    group: typeof block.admin?.group === 'string' ? block.admin.group : 'Other',
    description: descriptionOf(block),
    thumbnail: `/block-thumbnails/${block.slug}.jpg`,
    schema: toSchema(block.fields),
  }))
}

/** Each kind's start: its first sample, its related documents swapped for this database's ids. */
export async function starterBlocks(payload: Payload): Promise<Record<string, LayoutBlock>> {
  const all = async <T>(collection: Parameters<Payload['find']>[0]['collection'], key: string) => {
    const { docs } = await payload.find({ collection, limit: 1000, depth: 0, pagination: false })
    return new Map(
      (docs as unknown as Record<string, unknown>[]).map((doc) => [String(doc[key]), doc.id as T]),
    )
  }
  const [stats, divisions, forms, projects, clients, media] = await Promise.all([
    all<number>('stats', 'key'),
    all<number>('divisions', 'slug'),
    all<number>('forms', 'title'),
    all<number>('projects', 'slug'),
    all<number>('clients', 'name'),
    all<number>('media', 'filename'),
  ])
  // A reference this database lacks: marked, then left out rather than pointing nowhere.
  const MISSING = '__missing__'
  const missing = MISSING as unknown as number
  const refs: SeedRefs = {
    stat: (key) => stats.get(key) ?? missing,
    media: (image) => media.get(image.filename) ?? null,
    division: (slug) => divisions.get(slug) ?? missing,
    form: (title) => forms.get(title) ?? missing,
    project: (slug) => projects.get(slug) ?? missing,
    client: (name) => clients.get(name) ?? missing,
    page: () => undefined,
  }
  const starters: Record<string, LayoutBlock> = {}
  for (const { block } of BLOCK_SAMPLES) {
    if (starters[block.blockType]) continue
    starters[block.blockType] = JSON.parse(
      JSON.stringify(toInput(block, refs), (_key, value) => (value === MISSING ? null : value)),
    ) as LayoutBlock
  }
  return starters
}

/** The media documents behind these ids, as the editor shows them. */
export async function mediaInfo(payload: Payload, ids: readonly number[]): Promise<MediaInfo[]> {
  if (!ids.length) return []
  const { docs } = await payload.find({
    collection: 'media',
    where: { id: { in: [...new Set(ids)] } },
    limit: ids.length,
    depth: 0,
    pagination: false,
  })
  return docs.map(toMediaInfo)
}

/** Every media id in the layout's upload fields. */
export function mediaIdsIn(layout: readonly unknown[], catalog: readonly CatalogBlock[]): number[] {
  const ids: number[] = []
  const visit = (schema: readonly SchemaField[], data: unknown) => {
    if (!data || typeof data !== 'object') return
    for (const field of schema) {
      if (!field.name) continue
      const value = (data as Record<string, unknown>)[field.name]
      if (field.type === 'upload' && typeof value === 'number') ids.push(value)
      else if (field.type === 'group') visit(field.fields ?? [], value)
      else if (field.type === 'array' && Array.isArray(value))
        value.forEach((row) => visit(field.fields ?? [], row))
    }
  }
  for (const block of layout as LayoutBlock[]) {
    const kind = catalog.find((c) => c.slug === block.blockType)
    if (kind) visit(kind.schema, block)
  }
  return ids
}
