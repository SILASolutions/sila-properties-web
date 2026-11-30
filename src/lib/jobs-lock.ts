import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

/** The jobs queue's advisory lock key: any number of the site's own, used for nothing else. */
const JOBS_LOCK = 72_017_001

export type LockedRun<T> = { ran: true; result: T } | { ran: false }

/**
 * Runs `run` only while no other run holds the jobs queue's lock (ADR-0015). Two runs at once
 * (Vercel can deliver a cron twice) could both claim the same job and send its email twice; the
 * second now finds the lock taken and returns at once. The lock is transaction-scoped, so it
 * works through Supabase's transaction pooler and is released however the run ends; holding it
 * keeps one connection for the run's length.
 */
export async function withJobsLock<T>(
  payload: Payload,
  run: () => Promise<T>,
): Promise<LockedRun<T>> {
  const { sql } = await import('@payloadcms/db-postgres')
  // Payload types its adapter generically; this site's is always Postgres (BLUEPRINT §1).
  const { drizzle } = payload.db as unknown as PostgresAdapter
  return drizzle.transaction(async (tx) => {
    const { rows } = await tx.execute(sql`select pg_try_advisory_xact_lock(${JOBS_LOCK}) as locked`)
    if (!rows[0]?.locked) return { ran: false }
    return { ran: true, result: await run() }
  })
}
