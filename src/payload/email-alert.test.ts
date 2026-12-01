import type { PayloadRequest } from 'payload'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { alertOnLastFailure } from './email-alert'

const { captureMessage } = vi.hoisted(() => ({ captureMessage: vi.fn() }))
vi.mock('@sentry/nextjs', () => ({ captureMessage }))

type Args = Parameters<ReturnType<typeof alertOnLastFailure>>[0]

const error = vi.fn()
const args = (totalTried: number) =>
  ({
    job: { id: 41, taskSlug: 'notifyLead', input: { lead: 7, to: 'team' } },
    req: { payload: { logger: { error } } } as unknown as PayloadRequest,
    taskStatus: { totalTried },
  }) as unknown as Args

describe('the failed-email alert', () => {
  beforeEach(() => {
    error.mockClear()
    captureMessage.mockClear()
  })

  it('stays quiet while the email can still be tried again', async () => {
    for (const tried of [0, 1, 2]) await alertOnLastFailure(3)(args(tried))
    expect(error).not.toHaveBeenCalled()
    expect(captureMessage).not.toHaveBeenCalled()
  })

  it('tells the log and Sentry once the last try fails, by job and task only', async () => {
    await alertOnLastFailure(3)(args(3))
    const message = 'Email not sent: notifyLead failed 4 times (job 41).'
    expect(error).toHaveBeenCalledWith(message)
    expect(captureMessage).toHaveBeenCalledWith(message, {
      level: 'error',
      fingerprint: ['email-failed', 'notifyLead'],
      tags: { alert: 'email-failed', task: 'notifyLead' },
    })
    expect(JSON.stringify(captureMessage.mock.calls)).not.toContain('team')
  })
})
