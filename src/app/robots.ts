import type { MetadataRoute } from 'next'

import { getServerSideURL } from '@/lib/get-url'

/**
 * /robots.txt (M12, BLUEPRINT §10). Crawlers may read the site and its share images, but not the
 * admin, the rest of the API or search results (each a page of its own for every query). Vercel's
 * previews ask every crawler to stay out, so a preview never competes with the live site.
 */
export default function robots(): MetadataRoute.Robots {
  const environment = process.env.VERCEL_ENV
  if (environment === 'preview' || environment === 'development') {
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
