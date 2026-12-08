import type { MetadataRoute } from 'next'

import { getServerSideURL } from '@/lib/get-url'

/**
 * /robots.txt (M12, BLUEPRINT §10). Crawlers may read the site and its share images, but not the
 * admin, the rest of the API or search results (each a page of its own for every query). Vercel's
 * previews, and a staging site (`SITE_ENVIRONMENT=staging`, as on Azure: ADR-0011 in SILA
 * Properties), ask every crawler to stay out, so they never compete with the live site.
 */
export default function robots(): MetadataRoute.Robots {
  const environment = process.env.VERCEL_ENV
  const hidden =
    environment === 'preview' ||
    environment === 'development' ||
    process.env.SITE_ENVIRONMENT === 'staging'
  if (hidden) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/og'],
      disallow: ['/admin', '/api/', '/search', '/_kitchen-sink'],
    },
    sitemap: `${getServerSideURL()}/sitemap.xml`,
  }
}
