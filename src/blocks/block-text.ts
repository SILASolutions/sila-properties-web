import type { Locale } from '@/i18n/config'
import { getStatValues } from '@/lib/cms'
import { resolveStatTokens } from '@/lib/stat-tokens'

/**
 * A block's text: `{{stat:key}}` tokens in any field become the live figure from Stats
 * (CLAUDE.md content rule 2). Empty fields come back as an empty string.
 */
export async function blockText(locale: Locale) {
  const stats = await getStatValues(locale)
  return (text: string | null | undefined) => resolveStatTokens(text ?? '', stats)
}

export type BlockText = Awaited<ReturnType<typeof blockText>>
