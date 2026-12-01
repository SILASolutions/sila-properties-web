import { z } from 'zod'

import { defaultLocale, locales } from '@/i18n/config'

import { checkField, type FieldError, inputFields, normalize } from './rules'

/**
 * What /api/forms/submit accepts (CLAUDE.md API rules: Zod on every input). The envelope is the
 * same for every form; the values are checked against the form's own fields, with the rules the
 * browser uses, so an error comes back as a code per field.
 */
export const envelopeSchema = z.object({
  form: z.coerce.number().int().positive(),
  data: z
    .record(z.string().max(64), z.union([z.string().max(10_000), z.boolean(), z.number()]))
    .default({}),
  /** Cloudflare Turnstile's token. */
  token: z.string().max(4096).optional(),
  /** The honeypot: people never see it, so only bots fill it in. */
  website: z.string().max(1000).optional(),
  /** The page the form was sent from. */
  page: z.string().max(2000).optional(),
  locale: z.enum(locales).default(defaultLocale),
  /** A gated download the form unlocks. */
  download: z.coerce.number().int().positive().optional(),
})

export type Envelope = z.infer<typeof envelopeSchema>

type FormField = { blockType: string; name?: string | null }

export function valuesSchema(fields: readonly FormField[]) {
  const inputs = inputFields(fields as (FormField & { blockType: string })[])
  return z
    .record(z.string(), z.unknown())
    .check((ctx) => {
      for (const field of inputs) {
        const error = checkField(field, ctx.value[field.name])
        if (error)
          ctx.issues.push({ code: 'custom', input: ctx.value, path: [field.name], message: error })
      }
    })
    .transform((data) =>
      Object.fromEntries(inputs.map((field) => [field.name, normalize(field, data[field.name])])),
    )
}

/** The first error of each field, by name. */
export function fieldErrors(error: z.ZodError): Record<string, FieldError> {
  const errors: Record<string, FieldError> = {}
  for (const issue of error.issues) {
    const name = String(issue.path[0] ?? '')
    if (name && !errors[name]) errors[name] = issue.message as FieldError
  }
  return errors
}
