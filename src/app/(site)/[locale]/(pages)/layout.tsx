import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Analytics } from '@/analytics/Analytics'
import { ConsentBanner } from '@/design/chrome/ConsentBanner'
import { Footer } from '@/design/chrome/Footer'
import { isLocale } from '@/i18n/config'
import { consentContent, footerContent, navContent } from '@/lib/chrome-content'
import { getGlobal } from '@/lib/cms'
import { ScrollSpy } from '@/scroll/ScrollSpy'
import { SiteNav } from '@/scroll/SiteNav'

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

/**
 * The site's chrome around every CMS page: the skip link, the nav and the footer, from the
 * Header, Footer, UI Strings and Site Settings globals (cached, revalidated on publish); the
 * cookie banner, and analytics, which wait for its consent (M12).
 */
export default async function PagesLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [header, footer, strings, settings, cookies] = await Promise.all([
    getGlobal('header', locale),
    getGlobal('footer', locale),
    getGlobal('ui-strings', locale),
    getGlobal('site-settings', locale),
    getGlobal('cookie-consent', locale),
  ])
  const consent = consentContent(cookies, locale)

  return (
    <>
      <a
        href="#main"
        className="cap sr-only focus:not-sr-only focus:fixed focus:top-16 focus:left-16 focus:z-[70] focus:bg-burgundy focus:p-16 focus:text-limestone"
      >
        {strings.nav.skipLink}
      </a>
      <SiteNav content={navContent(header, strings, settings, locale)} />
      <ScrollSpy label={strings.scroll?.sections ?? ''} />
      {children}
      <Footer content={footerContent(footer, strings, settings, locale, cookies)} />
      {consent ? <ConsentBanner content={consent} /> : null}
      <Analytics
        ga4Id={settings.analytics?.ga4Id}
        clarityId={settings.analytics?.clarityId}
        vercel={Boolean(process.env.VERCEL)}
      />
    </>
  )
}
