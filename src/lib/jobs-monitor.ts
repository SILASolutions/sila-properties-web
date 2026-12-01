import vercel from '../../vercel.json'

/**
 * The jobs queue's scheduled run as a Sentry cron monitor (ADR-0030). Each run that Vercel Cron
 * starts checks in when it begins and when it ends, ok or failed. Sentry raises an issue when a
 * run fails, or when none arrives in time, and the "new issue" alert emails the team.
 *
 * - **The schedule** is vercel.json's, so the two can't drift apart.
 * - **The margin:** on Vercel's Hobby plan a daily cron fires any time within its hour, so a daily
 *   schedule gets the hour. A run every minute (Pro) gets two minutes.
 * - **Only on Vercel:** a computer's server runs the queue every minute itself (local-cron.ts),
 *   which isn't the schedule, so it doesn't check in.
 */
export const JOBS_MONITOR = 'jobs-queue'

export const JOBS_PATH = '/api/jobs/run'

type Cron = { path: string; schedule: string }

/** The monitor's settings for a cron schedule. */
export function monitorConfigFor(schedule: string) {
  const [, hour = '*'] = schedule.trim().split(/\s+/)
  const daily = /^\d+$/.test(hour)
  return {
    schedule: { type: 'crontab' as const, value: schedule },
    timezone: 'Etc/UTC',
    checkinMargin: daily ? 60 : 2,
    maxRuntime: 5,
    failureIssueThreshold: 1,
    recoveryThreshold: 1,
  }
}

const crons: Cron[] = vercel.crons ?? []
const schedule = crons.find((cron) => cron.path === JOBS_PATH)?.schedule
export const jobsMonitorConfig = schedule ? monitorConfigFor(schedule) : null

/** Runs the queue, checking in with Sentry when Vercel Cron's run should be watched. */
export async function monitoredRun<T>(
  run: () => Promise<T>,
  env: NodeJS.ProcessEnv = process.env,
): Promise<T> {
  if (!env.VERCEL || !env.SENTRY_DSN || !jobsMonitorConfig) return run()
  const Sentry = await import('@sentry/nextjs')
  try {
    return await Sentry.withMonitor(JOBS_MONITOR, run, jobsMonitorConfig)
  } finally {
    // A serverless function may stop once it answers: send the check-ins first.
    await Sentry.flush(2000)
  }
}
