import type { Field, GlobalConfig, Payload } from 'payload'

import { AnnouncementBar, Footer, Header } from '@/payload/globals/chrome'
import { CookieConsent, ModuleStrings, SiteSettings, UIStrings } from '@/payload/globals/settings'

import { type SeedRefs, toInput } from './to-input'

/**
 * The globals the seed writes (M6). Their reference content is their fields' defaults. Every
 * global is stored, so each language's text is told apart (an unsaved global serves its
 * defaults whatever the language, and the admin couldn't flag them as missing Hindi; M7).
 */
const GLOBALS: GlobalConfig[] = [
  Header,
  Footer,
  SiteSettings,
  UIStrings,
  ModuleStrings,
  AnnouncementBar,
  CookieConsent,
]

/** The site's default meta description: the brand's boilerplate (sila-properties-brand skill). */
const REFERENCE_DESCRIPTION =
  'SILA Properties creates thoughtful real estate shaped by a deep understanding of place, people and long-term value.'

/** A field list's default values, shaped as the data Payload stores. */
export function defaultsOf(fields: Field[]): Record<string, unknown> {
  const data: Record<string, unknown> = {}
  for (const field of fields) {
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const values = defaultsOf(tab.fields)
        if ('name' in tab && tab.name) data[tab.name] = values
        else Object.assign(data, values)
      }
    } else if (field.type === 'row' || field.type === 'collapsible') {
      Object.assign(data, defaultsOf(field.fields))
    } else if (field.type === 'group') {
      const values = defaultsOf(field.fields)
      if ('name' in field && field.name) data[field.name] = values
      else Object.assign(data, values)
    } else if (
      'name' in field &&
      'defaultValue' in field &&
      field.defaultValue !== undefined &&
      typeof field.defaultValue !== 'function'
    ) {
      data[field.name] = field.defaultValue
    }
  }
  return data
}

/**
 * Writes every global with the reference's content, and points their links at the seeded
 * pages, so a link follows its page if the slug changes.
 */
export async function seedGlobals(payload: Payload, refs: SeedRefs) {
  for (const global of GLOBALS) {
    const drafts = typeof global.versions === 'object' && Boolean(global.versions.drafts)
    await payload.updateGlobal({
      slug: global.slug as 'header',
      data: {
        ...toInput(defaultsOf(global.fields), refs),
        // The privacy notice the careers consent box links to (M9), and the reference's own
        // description: the default for any page without one of its own.
        ...(global.slug === 'site-settings'
          ? {
              privacyPage: refs.page('/privacy') ?? null,
              seo: { description: REFERENCE_DESCRIPTION },
            }
          : {}),
        // The cookie banner's link to the privacy policy (M12).
        ...(global.slug === 'cookie-consent'
          ? {
              policy: {
                label: 'Privacy Policy',
                type: 'internal',
                page: refs.page('/privacy') ?? null,
              },
            }
          : {}),
        ...(drafts ? { _status: 'published' } : {}),
      } as never,
    })
  }
}
