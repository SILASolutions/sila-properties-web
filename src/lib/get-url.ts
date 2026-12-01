const canUseDOM = typeof window !== 'undefined' && Boolean(window.document?.createElement)

/** The site's absolute URL on the server (no trailing slash). */
export const getServerSideURL = (): string =>
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')

/** The site's absolute URL in the browser, falling back to the server URL during SSR. */
export const getClientSideURL = (): string => {
  if (canUseDOM) {
    const { protocol, hostname, port } = window.location
    return `${protocol}//${hostname}${port ? `:${port}` : ''}`
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  return process.env.NEXT_PUBLIC_SERVER_URL || ''
}
