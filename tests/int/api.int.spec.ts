import config from '@payload-config'
import { type PostgresAdapter, sql } from '@payloadcms/db-postgres'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

describe('Payload local API', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  it('reads users', async () => {
    const users = await payload.find({ collection: 'users', limit: 1 })
    expect(Array.isArray(users.docs)).toBe(true)
  })

  it("keeps Payload's tables out of the public schema (ADR-0001)", async () => {
    // Payload types `db` as the generic adapter; this project always runs on Postgres.
    const db = payload.db as unknown as PostgresAdapter
    const { rows } = await db.drizzle.execute<{ table_schema: string }>(
      sql`select table_schema from information_schema.tables
          where table_name = 'users' and table_schema in ('public', 'payload')`,
    )
    expect(rows.map((row) => row.table_schema)).toEqual(['payload'])
  })
})

describe('what the public API shows a visitor', () => {
  beforeAll(async () => {
    payload ??= await getPayload({ config })
  })

  // A visitor's read: no user, access enforced.
  const visitor = { overrideAccess: false, depth: 0, limit: 1 } as const

  it('keeps the review notes and a figure’s source internal', async () => {
    const [page] = (await payload.find({ collection: 'pages', ...visitor })).docs
    expect(page).toBeDefined()
    expect(page).not.toHaveProperty('reviewStatus')
    expect(page).not.toHaveProperty('reviewNote')
    const [stat] = (await payload.find({ collection: 'stats', ...visitor })).docs
    expect(stat).toBeDefined()
    expect(stat).not.toHaveProperty('sourceNote')
    expect(stat).not.toHaveProperty('lastVerified')
  })

  it('shows a form’s fields but never its inboxes or auto-reply', async () => {
    const [form] = (await payload.find({ collection: 'forms', ...visitor })).docs
    expect(form?.fields?.length).toBeGreaterThan(0)
    // The routing field is public, so the form can preselect it (ADR-0006); its rules and inboxes
    // aren't: a hidden array reads as empty, a hidden field isn't there.
    expect(form?.routing?.rules ?? []).toEqual([])
    expect(form?.routing ?? {}).not.toHaveProperty('to')
    expect(form).not.toHaveProperty('autoReply')
  })

  it('has no GraphQL door', () => {
    expect(payload.config.graphQL.disable).toBe(true)
  })
})
