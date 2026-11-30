import * as Sentry from '@sentry/nextjs'

import { dataCollection, environment, tracesSampleRate } from '@/lib/sentry-options'

const dsn = process.env.SENTRY_DSN

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment,
  tracesSampleRate,
  dataCollection,
})
