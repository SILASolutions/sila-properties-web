/**
 * What a page section says, for its row in the admin: its label, title or first line, so an
 * editor can tell "Who we are" from "Our values" without opening each (ADR-0023).
 */

/** The fields that name a section, in the order they say most about it. */
const NAMING_FIELDS = [
  'label',
  'title',
  'headline',
  'lead',
  'tagline',
  'sub',
  'caption',
  'body',
  'text',
] as const

const MAX = 60

type Data = Record<string, unknown> | null | undefined

const textOf = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.replace(/\s+/g, ' ').trim() : null

const shorten = (text: string) =>
  text.length > MAX ? `${text.slice(0, MAX - 1).trimEnd()}…` : text

/** The section's name: its heading's label or title, else its first naming field with words. */
export function blockSummary(data: Data): string | null {
  if (!data) return null
  const header = data.header as Data
  for (const source of [header, data]) {
    if (!source) continue
    for (const field of NAMING_FIELDS) {
      const text = textOf(source[field])
      if (text) return shorten(text)
    }
  }
  return null
}
