import type { FieldError, InputField } from './rules'

/** The forms' words, from UI Strings (CLAUDE.md content rule 1). */
export type FormStrings = {
  submit: string
  sending: string
  sendAnother: string
  nameRequired: string
  emailInvalid: string
  thanks: string
  error: string
  required: string
  optionInvalid: string
  numberInvalid: string
  tooLong: string
  consentRequired: string
  tooMany: string
  botCheck: string
  honeypot: string
  downloadReady: string
  download: string
}

/** The words for a field's error code; the reference's own lines for the name and email. */
export function messageFor(
  field: Pick<InputField, 'blockType' | 'name'>,
  code: FieldError,
  strings: FormStrings,
): string {
  if (code === 'consent') return strings.consentRequired
  if (field.blockType === 'email' && (code === 'email' || code === 'required')) {
    return strings.emailInvalid
  }
  if (field.name === 'name' && code === 'required') return strings.nameRequired
  if (code === 'option') return strings.optionInvalid
  if (code === 'number') return strings.numberInvalid
  if (code === 'tooLong') return strings.tooLong
  return strings.required
}

/** "Thank you, {name}." with the first name, or without the name when there's none. */
export function thanksFor(template: string, name: string) {
  const first = name.trim().split(/\s+/)[0] ?? ''
  return first ? template.replaceAll('{name}', first) : template.replace(/,?\s*\{name\}/g, '')
}
