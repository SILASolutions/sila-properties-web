import type { TaskConfig } from 'payload'

type TaskCallback = NonNullable<TaskConfig['onFail']>

/** How many times an email task tries again before it gives up (BLUEPRINT §1). */
export const EMAIL_RETRIES = 3

/**
 * The failed-email alert (BLUEPRINT §11). Payload calls a task's `onFail` after every failed try.
 * After the last one the email is lost unless someone acts, so the log and Sentry hear of it,
 * naming the job and its task, never the address (CLAUDE.md). Sentry's alert rule tells the
 * team, and the runbook says how to send it again (docs/RUNBOOK.md).
 */
export const alertOnLastFailure =
  (retries: number): TaskCallback =>
  async ({ job, req, taskStatus }) => {
    if ((taskStatus?.totalTried ?? 0) < retries) return
    const task = String(job.taskSlug ?? 'email')
    const message = `Email not sent: ${task} failed ${retries + 1} times (job ${job.id}).`
    req.payload.logger.error(message)
    const Sentry = await import('@sentry/nextjs')
    Sentry.captureMessage(message, {
      level: 'error',
      fingerprint: ['email-failed', task],
      tags: { alert: 'email-failed', task },
    })
  }
