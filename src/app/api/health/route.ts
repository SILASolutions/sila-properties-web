import { type PostgresAdapter, sql } from '@payloadcms/db-postgres'

import { payloadClient } from '@/lib/cms'

/**
 * For the uptime monitor (BLUEPRINT §11, docs/RUNBOOK.md): 200 when the site answers and reaches
 * its database, 503 when it can't. It says nothing more, and is never stored.
 */
export async function GET() {
  const headers = { 'cache-control': 'no-store' }
  try {
    const payload = await payloadClient()
    await (payload.db as unknown as PostgresAdapter).drizzle.execute(sql`select 1`)
    return Response.json({ ok: true }, { headers })
  } catch {
    return Response.json({ ok: false }, { status: 503, headers })
  }
}
