import * as Sentry from '@sentry/nextjs'

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('../sentry.server.config')
    // Off Vercel, run the jobs queue every minute through its endpoint (src/lib/local-cron.ts).
    // Not during builds, which also load this file.
    if (!process.env.VERCEL && process.env.NEXT_PHASE !== 'phase-production-build') {
      const { startLocalCron } = await import('./lib/local-cron')
      startLocalCron()
    }
  }
  if (process.env.NEXT_RUNTIME === 'edge') await import('../sentry.edge.config')
}

export const onRequestError = Sentry.captureRequestError
