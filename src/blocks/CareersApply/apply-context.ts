import type { Locale } from '@/i18n/config'
import { getGlobal } from '@/lib/cms'
import type { FormStrings } from '@/lib/forms/messages'
import { localizePath } from '@/lib/links'
import { pagePaths } from '@/lib/page-paths'
import type { ModuleString } from '@/payload-types'

/** What the application form needs from the CMS: its words, the privacy link, the bot check. */
export type ApplyContext = {
  careers: ModuleString['careers']
  forms: FormStrings
  privacy?: string
  siteKey?: string
}

export async function applyContext(locale: Locale): Promise<ApplyContext> {
  const [strings, modules, settings] = await Promise.all([
    getGlobal('ui-strings', locale),
    getGlobal('module-strings', locale),
    getGlobal('site-settings', locale),
  ])
  const page = settings.privacyPage
  const pageId = typeof page === 'object' ? page?.id : page
  const paths = pageId ? await pagePaths(pageId) : null
  return {
    careers: modules.careers,
    forms: strings.forms as FormStrings,
    privacy: paths ? localizePath(paths[locale], locale) : undefined,
    siteKey: settings.turnstileSiteKey || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
  }
}
