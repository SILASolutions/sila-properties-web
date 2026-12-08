import { afterEach, describe, expect, it, vi } from 'vitest'

import vercel from '../../vercel.json'
import {
  EVERY_MINUTE,
  JOBS_MONITOR,
  jobsMonitorConfig,
  monitorConfigFor,
  monitoredRun,
} from './jobs-monitor'

const withMonitor = vi.fn((_slug: string, run: () => unknown) => run())
const flush = vi.fn(async () => true)
vi.mock('@sentry/nextjs', () => ({ withMonitor, flush }))

afterEach(() => vi.clearAllMocks())

describe('the jobs queue’s cron monitor (ADR-0030)', () => {
  it('follows vercel.json’s schedule, in UTC', () => {
    const cron = vercel.crons.find((entry) => entry.path === '/api/jobs/run')
    expect(jobsMonitorConfig?.schedule).toEqual({ type: 'crontab', value: cron?.schedule })
    expect(jobsMonitorConfig?.timezone).toBe('Etc/UTC')
  })

  it('gives a daily run its hour (Hobby fires it any time in it), a minutely run two minutes', () => {
    expect(monitorConfigFor('0 4 * * *').checkinMargin).toBe(60)
    expect(monitorConfigFor('* * * * *').checkinMargin).toBe(2)
  })

  it('checks in on Vercel with Sentry set up, and returns the run’s result', async () => {
    const run = vi.fn(async () => 'ran')
    expect(await monitoredRun(run, { NODE_ENV: 'test' })).toBe('ran')
    expect(withMonitor).not.toHaveBeenCalled()

    expect(
      await monitoredRun(run, {
        NODE_ENV: 'test',
        VERCEL: '1',
        SENTRY_DSN: 'https://k@o.ingest.de.sentry.io/1',
      }),
    ).toBe('ran')
    expect(withMonitor).toHaveBeenCalledWith(JOBS_MONITOR, run, jobsMonitorConfig)
    expect(flush).toHaveBeenCalled()
  })

  it('watches the always-on server’s every-minute run on Azure Container Apps', async () => {
    const run = vi.fn(async () => 'ran')
    await monitoredRun(run, {
      NODE_ENV: 'test',
      CONTAINER_APP_NAME: 'sila-properties-web',
      SENTRY_DSN: 'https://k@o.ingest.de.sentry.io/1',
    })
    expect(withMonitor).toHaveBeenCalledWith(JOBS_MONITOR, run, monitorConfigFor(EVERY_MINUTE))
    expect(monitorConfigFor(EVERY_MINUTE).checkinMargin).toBe(2)
  })

  it('still sends its check-ins when the run fails', async () => {
    const run = vi.fn(async () => {
      throw new Error('queue down')
    })
    await expect(
      monitoredRun(run, {
        NODE_ENV: 'test',
        VERCEL: '1',
        SENTRY_DSN: 'https://k@o.ingest.de.sentry.io/1',
      }),
    ).rejects.toThrow('queue down')
    expect(flush).toHaveBeenCalled()
  })
})
