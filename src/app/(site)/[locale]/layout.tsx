import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import '@/design/globals.css'
import { isLocale, locales } from '@/i18n/config'
import { getGlobal } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { OG_COLOURS } from '@/lib/seo/og'
import { getVeilPatterns } from '@/lib/veil-patterns'
import { LoopTakeover } from '@/motion/LoopTakeover'
import { MotionInit } from '@/motion/MotionInit'
import { MotionProvider } from '@/motion/MotionProvider'
import { PageVeil } from '@/motion/PageVeil'
import { Preloader } from '@/motion/Preloader'
import { RevealObserver } from '@/motion/RevealObserver'
import { SnapScroller } from '@/scroll/SnapScroller'

/**
 * Geist as the brand supplies it (sila-web ADR-0025, ADR-0026): its Light, Regular and
 * Medium files, version 1.401, the weights the design uses. The npm package's newer, redrawn
 * Geist (1.900) set the site's text thinner and softer than the brand's. Served from this site.
 */
const geist = localFont({
  src: [
    { path: '../../../design/fonts/Geist-Light.woff2', weight: '300', style: 'normal' },
    { path: '../../../design/fonts/Geist-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../../design/fonts/Geist-Medium.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-geist-sans',
  display: 'swap',
})

/**
 * Marcellus (OFL), the face the design is set in: it stands in for Partner Serif, which SILA
 * can't serve on the web without a web licence (ADR-0001). Headlines read it through
 * --font-display, so the licensed face drops in there. Served from this site.
 */
const marcellus = localFont({
  // WOFF of the same font (every glyph kept): 22 KB where the TTF is 46 (M11). The TTF stays for
  // the share card, which reads TTF.
  src: [{ path: '../../../design/fonts/Marcellus-Regular.woff', weight: '400', style: 'normal' }],
  variable: '--font-marcellus',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
}

/** Phones tint their browser's bar with the burgundy of the site's dark grounds. */
export const viewport: Viewport = { themeColor: OG_COLOURS.ground }

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

/**
 * The document for every site page: fonts, the motion engine and the snap scroller, tuned by Site
 * Settings (motion tier, effects switched off, preloader, snapping). The nav and footer belong to
 * the (pages) group's layout, so dev-only pages can render their own.
 */
export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [settings, patterns] = await Promise.all([
    getGlobal('site-settings', locale),
    getVeilPatterns(),
  ])
  const disabled = settings.motion?.disabled ?? []
  const tier = settings.motion?.tier ?? 'auto'

  return (
    // The head script (MotionInit) adds the motion tier classes before the first paint, so the
    // root element's class differs from the server's on purpose.
    <html
      lang={locale}
      className={`${geist.variable} ${marcellus.variable}`}
      suppressHydrationWarning
      data-motion-setting={tier === 'auto' ? undefined : tier}
      data-preloader={disabled.includes('preloader') ? 'off' : undefined}
    >
      <body>
        <MotionInit />
        <MotionProvider settings={{ tier, disabled }}>
          <SnapScroller enabled={settings.snap ?? true}>{children}</SnapScroller>
          <RevealObserver />
          <LoopTakeover />
          <PageVeil patterns={patterns} />
          <Preloader />
        </MotionProvider>
      </body>
    </html>
  )
}
