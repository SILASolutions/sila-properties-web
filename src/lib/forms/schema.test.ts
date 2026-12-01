import { describe, expect, it } from 'vitest'

import { envelopeSchema, fieldErrors, valuesSchema } from './schema'

const fields = [
  { blockType: 'text', name: 'name', required: true },
  { blockType: 'email', name: 'email', required: true },
  { blockType: 'select', name: 'division', options: [{ value: 'facilities' }] },
  { blockType: 'message', name: 'note' },
  { blockType: 'consent', name: 'consent' },
]

describe('valuesSchema', () => {
  it('keeps the form’s fields, trimmed, and drops anything else', () => {
    const parsed = valuesSchema(fields).parse({
      name: ' Asha ',
      email: 'asha@example.com',
      division: 'facilities',
      consent: 'on',
      extra: 'dropped',
    })
    expect(parsed).toEqual({
      name: 'Asha',
      email: 'asha@example.com',
      division: 'facilities',
      consent: true,
    })
  })

  it('answers with a code per field', () => {
    const parsed = valuesSchema(fields).safeParse({ email: 'asha@', division: 'food' })
    expect(parsed.success).toBe(false)
    expect(fieldErrors(parsed.error!)).toEqual({
      name: 'required',
      email: 'email',
      division: 'option',
      consent: 'consent',
    })
  })
})

describe('envelopeSchema', () => {
  it('takes the form id as a number or numeric text, and defaults the language', () => {
    expect(envelopeSchema.parse({ form: '3' })).toMatchObject({ form: 3, data: {}, locale: 'en' })
    expect(envelopeSchema.safeParse({ form: 'x' }).success).toBe(false)
    expect(envelopeSchema.safeParse({ form: 1, locale: 'fr' }).success).toBe(false)
  })
})
