/**
 * Stat tokens in copy (BLUEPRINT §6.1): `{{stat:sqft}}` in any text or rich text renders the live
 * figure from Stats, so figures inside sentences ("over {{stat:sqft}} sq. ft.") come from one
 * place too (CLAUDE.md content rule 2).
 */
const TOKEN = /\{\{\s*stat:([a-z0-9][a-z0-9-]*)\s*\}\}/gi

/** The stat keys a text refers to. */
export function statKeysIn(text: string): string[] {
  return [...text.matchAll(TOKEN)].map((m) => m[1]!.toLowerCase())
}

/** Replaces each token with its stat's value; unknown keys are left visible so they get noticed. */
export function resolveStatTokens(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(TOKEN, (token, key: string) => values[key.toLowerCase()] ?? token)
}

/** Keys used in the text that don't exist in Stats. */
export function unknownStatKeys(text: string, known: ReadonlySet<string>): string[] {
  return [...new Set(statKeysIn(text))].filter((key) => !known.has(key))
}
