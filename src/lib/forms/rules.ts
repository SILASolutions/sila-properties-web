/**
 * What a form field accepts (M8). The same rules run in the browser, for inline messages, and on
 * the server, inside the submission's Zod schema, so they never disagree. Errors are codes; the
 * browser shows the words for them from UI Strings.
 */
export type FieldError = 'required' | 'email' | 'tooLong' | 'option' | 'number' | 'consent'

/** The part of a form-builder field the rules read. */
export type InputField = {
  blockType: string
  name: string
  required?: boolean | null
  options?: { value: string }[] | null
}

/** Field types that take a value (a "message" block only shows text). */
const INPUTS = new Set([
  'text',
  'email',
  'textarea',
  'number',
  'select',
  'country',
  'state',
  'checkbox',
  'consent',
])

const MAX_LENGTH: Record<string, number> = { email: 254, textarea: 5000 }
const DEFAULT_MAX_LENGTH = 200

/** The reference's check: something, an @, something, a dot, something. */
export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

const isOn = (value: unknown) => value === true || value === 'on' || value === 'true'

export function inputFields<T extends { blockType: string }>(fields: readonly T[]) {
  return fields.filter(
    (field): field is T & InputField =>
      INPUTS.has(field.blockType) && 'name' in field && Boolean((field as { name?: string }).name),
  )
}

/** A value as it's stored: trimmed text, or true/false for a checkbox. */
export function normalize(field: InputField, value: unknown): string | boolean {
  if (field.blockType === 'checkbox' || field.blockType === 'consent') return isOn(value)
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' ? value.trim() : ''
}

export function checkField(field: InputField, value: unknown): FieldError | null {
  // A consent box is always required (BLUEPRINT §8.1).
  if (field.blockType === 'consent') return isOn(value) ? null : 'consent'
  if (field.blockType === 'checkbox') return field.required && !isOn(value) ? 'required' : null
  const text = normalize(field, value) as string
  if (!text) return field.required ? 'required' : null
  if (text.length > (MAX_LENGTH[field.blockType] ?? DEFAULT_MAX_LENGTH)) return 'tooLong'
  if (field.blockType === 'email' && !EMAIL.test(text)) return 'email'
  if (field.blockType === 'number' && !Number.isFinite(Number(text))) return 'number'
  if (field.blockType === 'select' && !(field.options ?? []).some((o) => o.value === text)) {
    return 'option'
  }
  return null
}
