/**
 * Sentry in the browser (BLUEPRINT §11), kept out of the first load: its SDK is fetched once the
 * page has loaded, and only when a DSN is set, so it never counts against the 180KB budget for
 * the home page's JavaScript (M13, ADR-0015). Errors in the moments before it arrives go
 * unreported; the server's errors are always caught (instrumentation.ts).
 */
type SentryModule = typeof import('@sentry/nextjs')

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
let sentry: SentryModule | undefined

if (dsn) {
  const start = () =>
    void Promise.all([import('@sentry/nextjs'), import('@/lib/sentry-options')]).then(
      ([module, { dataCollection, environment, tracesSampleRate }]) => {
        module.init({ dsn, environment, tracesSampleRate, dataCollection })
        sentry = module
      },
    )
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}

export const onRouterTransitionStart: SentryModule['captureRouterTransitionStart'] = (...args) =>
  sentry?.captureRouterTransitionStart(...args)
