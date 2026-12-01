/**
 * The jobs runner off Vercel (local dev, `next start`, any long-running host). Vercel Cron calls
 * /api/jobs/run every minute (vercel.json); this timer calls the same route on this
 * server at the start of every minute, so jobs always run inside a request, as they do on Vercel.
 * Payload's in-process autoRun doesn't do that: its timers carry the async context of the
 * request that started them, where Next.js silently drops cache revalidations, so a scheduled
 * publish would never reach the site.
 */
const STARTED = Symbol.for('sila.localCron')

export function startLocalCron(): void {
  const scope = globalThis as typeof globalThis & { [STARTED]?: boolean }
  if (scope[STARTED]) return
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.warn('CRON_SECRET is not set, so scheduled jobs (like scheduled publishing) won’t run.')
    return
  }
  scope[STARTED] = true

  const tick = async () => {
    // Next.js sets PORT once the server is listening.
    const port = process.env.PORT
    if (!port) return
    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/jobs/run`, {
        headers: { authorization: `Bearer ${secret}` },
        signal: AbortSignal.timeout(55_000),
      })
      if (!response.ok) console.warn(`Jobs run answered ${response.status}`)
    } catch (error) {
      console.warn('Jobs run failed', error)
    }
  }

  const schedule = () => {
    const timer = setTimeout(
      () => {
        void tick()
        schedule()
      },
      60_000 - (Date.now() % 60_000),
    )
    // Never keeps a process alive on its own.
    timer.unref()
  }
  schedule()
}
