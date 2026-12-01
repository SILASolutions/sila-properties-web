import { payloadClient } from '@/lib/cms'
import { hasCronSecret } from '@/lib/cron-secret'
import { withJobsLock } from '@/lib/jobs-lock'
import { monitoredRun } from '@/lib/jobs-monitor'

const headers = { 'cache-control': 'no-store' }

/**
 * Runs the jobs queue (BLUEPRINT §1): its schedules, then the jobs due. Vercel Cron calls it
 * every minute with CRON_SECRET (vercel.json), and src/lib/local-cron.ts does elsewhere. One run
 * at a time (src/lib/jobs-lock.ts): a run that finds another under way returns at once.
 * Payload's own /api/payload-jobs/run stays for super admins, without the lock.
 */
export async function GET(request: Request) {
  if (!hasCronSecret(request.headers)) {
    return Response.json({ ok: false }, { status: 401, headers })
  }
  const payload = await payloadClient()
  try {
    // Vercel Cron's runs check in with Sentry's cron monitor (ADR-0030).
    const outcome = await monitoredRun(() =>
      withJobsLock(payload, async () => {
        if (payload.config.jobs.scheduling) await payload.jobs.handleSchedules()
        return payload.jobs.run({ overrideAccess: true })
      }),
    )
    if (!outcome.ran) return Response.json({ ok: true, skipped: true }, { headers })
    const { noJobsRemaining, remainingJobsFromQueried } = outcome.result
    return Response.json({ ok: true, noJobsRemaining, remainingJobsFromQueried }, { headers })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'The jobs queue run failed.' })
    return Response.json({ ok: false }, { status: 500, headers })
  }
}
