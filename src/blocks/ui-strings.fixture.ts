import { UIStrings } from '@/payload/globals/settings'
import type { UiString } from '@/payload-types'
import { defaultsOf } from '@/seed/globals'

/** UI Strings as the site starts with them (their defaults), for block tests. */
export const UI_STRINGS = defaultsOf(UIStrings.fields) as unknown as UiString

/** Every UI string, for expectOnlyFieldText's allowed words. */
export const uiStringValues = (group: keyof UiString): string[] =>
  Object.values((UI_STRINGS[group] ?? {}) as Record<string, unknown>).filter(
    (v): v is string => typeof v === 'string',
  )
