import vercel from '../../vercel.json'

/**
 * The jobs queue's scheduled run as a Sentry cron monitor (ADR-0030). Each run that Vercel Cron
 * starts checks in when it begins and when it ends, ok or failed. Sentry raises an issue when a
 * run fails, or when none arrives in time, and the "new issue" alert emails the team.
 *
 * - **The schedule** is vercel.json's, so the two can't drift apart.
 * - **The margin:** on Vercel's Hobby plan a daily cron fires any time within its hour, so a daily
 *   schedule gets the hour. A run every minute (Pro) gets two minutes.
 * - **On Azure Container Apps** (ADR-0011 in SILA Properties) the always-on server runs the queue
 *   every minute itself (local-cron.ts), so the monitor watches that minute, with two minutes'
 *   margin: a silent monitor means the site's server is down.
 * - **Not on a computer:** its server runs the queue the same way, but nothing watches it.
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

/** Every minute: the always-on server's own timer (local-cron.ts). */
export const EVERY_MINUTE = '* * * * *'

/** The monitor's settings where the queue's runs are watched, or null where they aren't. */
export function watchedConfig(env: NodeJS.ProcessEnv): ReturnType<typeof monitorConfigFor> | null {
  if (env.VERCEL) return jobsMonitorConfig
  // Azure Container Apps names every app's containers with this variable.
  if (env.CONTAINER_APP_NAME) return monitorConfigFor(EVERY_MINUTE)
  return null
}

/** Runs the queue, checking in with Sentry where its runs should be watched. */
export async function monitoredRun<T>(
  run: () => Promise<T>,
  env: NodeJS.ProcessEnv = process.env,
): Promise<T> {
  const config = watchedConfig(env)
  if (!env.SENTRY_DSN || !config) return run()
  const Sentry = await import('@sentry/nextjs')
  try {
    return await Sentry.withMonitor(JOBS_MONITOR, run, config)
  } finally {
    // A serverless function may stop once it answers: send the check-ins first.
    await Sentry.flush(2000)
  }
}
