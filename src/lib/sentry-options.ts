import type * as Sentry from '@sentry/nextjs'

type InitOptions = NonNullable<Parameters<typeof Sentry.init>[0]>

/**
 * CLAUDE.md API rules: never send personal data (emails, phones, CV contents). Sentry v11 collects
 * user info, cookies, headers, request bodies and query strings by default, so each one is switched
 * off here. Errors still arrive with stack traces and breadcrumbs.
 */
export const dataCollection: InitOptions['dataCollection'] = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: true, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
}

/**
 * Where an event came from, so staging's errors don't read as production's:
 * `NEXT_PUBLIC_SENTRY_ENVIRONMENT` ("staging" on the staging site), else development or production.
 */
export const environment =
  process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ||
  (process.env.NODE_ENV === 'development' ? 'development' : 'production')

/** Every trace on a development server, so one shows when checking; a tenth elsewhere (ADR-0015). */
export const tracesSampleRate = process.env.NODE_ENV === 'development' ? 1 : 0.1
