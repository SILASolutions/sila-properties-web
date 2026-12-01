import { type PostgresAdapter, sql } from '@payloadcms/db-postgres'
import { APIError, type CollectionBeforeDeleteHook, type Payload } from 'payload'

/**
 * Where a media file is still used. Postgres drops a deleted file's references silently (every
 * upload field's key is ON DELETE SET NULL): a page loses its photo on the live site, and its
 * next save fails where the photo is required. So a file in use can't be deleted.
 *
 * The references are read from the database's own foreign keys, so a new block or field is
 * covered without listing it here. Each is named after the document or global it belongs to,
 * found by following `_parent_id` up from block and array tables. Versions don't count: an old
 * version that loses a photo only matters if it's restored.
 */
type Reference = { table: string; column: string; owner: string }

let references: Promise<Reference[]> | null = null

const db = (payload: Payload) => payload.db as unknown as PostgresAdapter

async function loadReferences(payload: Payload): Promise<Reference[]> {
  const schema = db(payload).schemaName || 'public'
  const keys = await db(payload).drizzle.execute<{ child: string; col: string; parent: string }>(
    sql`select tc.table_name as child, kcu.column_name as col, ccu.table_name as parent
        from information_schema.table_constraints tc
        join information_schema.key_column_usage kcu
          on kcu.constraint_name = tc.constraint_name and kcu.table_schema = tc.table_schema
        join information_schema.constraint_column_usage ccu
          on ccu.constraint_name = tc.constraint_name and ccu.table_schema = tc.table_schema
        where tc.constraint_type = 'FOREIGN KEY' and tc.table_schema = ${schema}`,
  )
  const parentOf = new Map<string, string>()
  for (const key of keys.rows) if (key.col === '_parent_id') parentOf.set(key.child, key.parent)
  const ownerOf = (table: string) => {
    let current = table
    for (let depth = 0; depth < 12 && parentOf.has(current); depth++)
      current = parentOf.get(current)!
    return current
  }
  return keys.rows
    .filter((key) => key.parent === 'media' && key.col !== '_parent_id')
    .filter((key) => !key.child.startsWith('_') && !key.child.startsWith('payload_'))
    .map((key) => ({ table: key.child, column: key.col, owner: ownerOf(key.child) }))
    .filter((reference) => reference.owner !== 'media')
}

const snake = (slug: string) => slug.replace(/-/g, '_')

/** What the owner's table is called in the admin: a collection's plural, a global's label. */
function labelOf(payload: Payload, owner: string): string {
  const collection = payload.config.collections.find((c) => snake(c.slug) === owner)
  if (collection) {
    const plural = collection.labels?.plural
    return typeof plural === 'string' ? plural : collection.slug
  }
  const global = payload.config.globals.find((g) => snake(g.slug) === owner)
  if (global) return typeof global.label === 'string' ? global.label : global.slug
  return owner
}

/** Each place a file is used, by owner, with how many times. Empty when it's free to delete. */
export async function mediaUsage(payload: Payload, id: number | string) {
  references ??= loadReferences(payload).catch((error) => {
    references = null
    throw error
  })
  const schema = db(payload).schemaName || 'public'
  const list = await references
  if (!list.length) return []
  // One query: a count per referencing column, summed by owner.
  const counts = sql.join(
    list.map(
      ({ table, column, owner }) =>
        sql`select ${owner}::text as owner, count(*)::int as n
            from ${sql.identifier(schema)}.${sql.identifier(table)}
            where ${sql.identifier(column)} = ${Number(id)}`,
    ),
    sql` union all `,
  )
  const { rows } = await db(payload).drizzle.execute<{ owner: string; n: number }>(
    sql`select owner, sum(n)::int as n from (${counts}) as uses group by owner having sum(n) > 0`,
  )
  return rows.map(({ owner, n }) => ({ label: labelOf(payload, owner), count: n }))
}

/** Refuses to delete a file that's still used, and says where. */
export const refuseDeletingUsedMedia: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const usage = await mediaUsage(req.payload, id)
  if (!usage.length) return
  const where = usage.map(({ label, count }) => `${label} (${count})`).join(', ')
  throw new APIError(
    `This file is still used: ${where}. Replace it there first, then delete it.`,
    409,
    null,
    true,
  )
}
