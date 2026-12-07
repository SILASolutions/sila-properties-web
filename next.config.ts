import { withPayload } from '@payloadcms/next/withPayload'
import { withSentryConfig } from '@sentry/nextjs/config'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// The site's own address: set on a long-running host such as Azure (ADR-0011 in SILA
// Properties), given by Vercel there, or the development server's.
const serverURL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.__NEXT_PRIVATE_ORIGIN || 'http://localhost:3000')

const isProduction = process.env.NODE_ENV === 'production'

/**
 * The public media storage's address, when photos load straight from storage (ADR-0028): pages
 * may show images from it, and the image optimiser may fetch them. Supabase's bucket or Azure's
 * container, whichever is set; checked in `src/lib/env.ts`.
 */
const mediaPublicAddress = process.env.S3_MEDIA_PUBLIC_URL || process.env.AZURE_MEDIA_PUBLIC_URL
const mediaPublicURL = mediaPublicAddress ? new URL(mediaPublicAddress.replace(/\/+$/, '')) : null
const MEDIA_ORIGIN = mediaPublicURL ? ` ${mediaPublicURL.origin}` : ''

/**
 * What the site's pages may load (M13, BLUEPRINT §11): the site itself, Cloudflare Turnstile
 * and, after cookie consent, GA4 and Microsoft Clarity; Sentry receives errors. Inline scripts
 * are allowed: pages are static and revalidated by tag, and the per-request nonces that would
 * replace them make every page dynamic (ADR-0015). Production only: the development server
 * needs eval.
 */
const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://*.googletagmanager.com https://www.clarity.ms https://*.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${MEDIA_ORIGIN} https://*.googletagmanager.com https://*.google-analytics.com https://*.clarity.ms https://c.bing.com`,
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io",
  "frame-src 'self' https://challenges.cloudflare.com",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self' blob:",
].join('; ')

/** The admin's: Payload's editors also evaluate code, and its code fields load Monaco from jsDelivr. */
const ADMIN_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "connect-src 'self' https://cdn.jsdelivr.net",
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self' blob:",
].join('; ')

/** On every response (HSTS is ignored over plain HTTP, so local servers are unaffected). */
const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The development badge sat over the page; production never shows it.
  devIndicators: false,
  async headers() {
    const csp = (value: string) => ({ key: 'Content-Security-Policy', value })
    // API responses are never stored (BLUEPRINT §11), apart from the public images: share cards,
    // which their route caches, and media files. Payload's REST answers set no header of their own.
    const api = {
      source: '/api/:path((?!og|media/).*)',
      headers: [{ key: 'Cache-Control', value: 'no-store' }],
    }
    if (!isProduction) return [{ source: '/:path*', headers: SECURITY_HEADERS }, api]
    // The later rule wins for the admin's own policy.
    return [
      { source: '/:path*', headers: [...SECURITY_HEADERS, csp(SITE_CSP)] },
      { source: '/admin/:path*', headers: [csp(ADMIN_CSP)] },
      api,
    ]
  },
  // A self-contained server for the Docker image (Dockerfile, ADR-0011 in SILA Properties); Vercel
  // builds without it.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  // The share image route reads Geist from disk (src/app/api/og); keep the file in its bundle.
  outputFileTracingIncludes: {
    '/api/og': ['./src/design/fonts/Geist-Light.ttf'],
  },
  // Needed on Windows until Next.js fixes Turbopack Sass resolution (vercel/next.js#86431).
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    // Payload media, images imported into the code, and the sample photo that stands in for
    // the reference's images in block seeds until they're uploaded (public/samples).
    localPatterns: [
      { pathname: '/api/media/file/**' },
      { pathname: '/_next/static/media/**' },
      { pathname: '/samples/**' },
    ],
    qualities: [75, 100],
    // AVIF first, then WebP (BLUEPRINT §11): AVIF is smaller; each size is encoded once, then cached.
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      ...[serverURL].map((item) => {
        const url = new URL(item)
        return {
          hostname: url.hostname,
          protocol: url.protocol.replace(':', '') as 'http' | 'https',
        }
      }),
      // Photos straight from the media bucket (ADR-0028): that bucket's folder only.
      ...(mediaPublicURL
        ? [
            {
              protocol: 'https' as const,
              hostname: mediaPublicURL.hostname,
              pathname: `${mediaPublicURL.pathname}/**`,
            },
          ]
        : []),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  reactStrictMode: true,
  turbopack: {
    root: path.resolve(dirname),
  },
}

// Sentry only uploads source maps when SENTRY_AUTH_TOKEN is set; without SENTRY_DSN it reports nothing.
export default withSentryConfig(withPayload(nextConfig, { devBundleServerPackages: false }), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // A release per deployment, so an issue names the deploy it came from. Without git on Vercel
  // (deploys from a computer) the deployment's id stands in for the commit.
  release: {
    name: process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || undefined,
  },
  silent: !process.env.CI,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  telemetry: false,
})
