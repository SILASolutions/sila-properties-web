import type { MetadataRoute } from 'next'

import { defaultLocale } from '@/i18n/config'
import { getGlobal } from '@/lib/cms'
import { OG_COLOURS } from '@/lib/seo/og'

/**
 * The web app manifest, for "Add to home screen": the name from Site Settings (never from code,
 * CLAUDE.md design rule 7), the square icon, and the ink ground.
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getGlobal('site-settings', defaultLocale)
  const name = settings.siteName ?? ''
  return {
    name,
    short_name: name,
    start_url: '/',
    display: 'browser',
    background_color: OG_COLOURS.ground,
    theme_color: OG_COLOURS.ground,
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
