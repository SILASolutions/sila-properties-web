/**
 * The site is in English only (ADR-0017), served at the root. The pages keep their language
 * segment (app/(site)/[locale]) and every content field stays localized, so another language can
 * be added later without moving any content.
 */
export const locales = ['en'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value)
