import { describe, expect, it } from 'vitest'

import { checkField, inputFields, normalize } from './rules'

const text = { blockType: 'text', name: 'name', required: true }
const email = { blockType: 'email', name: 'email', required: true }
const select = {
  blockType: 'select',
  name: 'division',
  options: [{ value: 'facilities' }, { value: 'food' }],
}

describe('checkField', () => {
  it('asks for required values, and lets optional ones be empty', () => {
    expect(checkField(text, '   ')).toBe('required')
    expect(checkField(text, 'Asha')).toBeNull()
    expect(checkField({ ...text, required: false }, '')).toBeNull()
  })

  it('checks email addresses as the reference does', () => {
    expect(checkField(email, 'asha@')).toBe('email')
    expect(checkField(email, 'asha@example')).toBe('email')
    expect(checkField(email, ' asha@example.com ')).toBeNull()
  })

  it('accepts only the options a select offers', () => {
    expect(checkField(select, 'facilities')).toBeNull()
    expect(checkField(select, 'careers')).toBe('option')
    expect(checkField(select, '')).toBeNull()
  })

  it('caps lengths, and longer for messages', () => {
    expect(checkField(text, 'a'.repeat(201))).toBe('tooLong')
    expect(checkField({ blockType: 'textarea', name: 'message' }, 'a'.repeat(2000))).toBeNull()
    expect(checkField({ blockType: 'textarea', name: 'message' }, 'a'.repeat(5001))).toBe('tooLong')
  })

  it('always requires consent', () => {
    const consent = { blockType: 'consent', name: 'consent', required: false }
    expect(checkField(consent, undefined)).toBe('consent')
    expect(checkField(consent, 'on')).toBeNull()
    expect(checkField(consent, true)).toBeNull()
  })
})

describe('inputFields and normalize', () => {
  it('keeps the fields that take a value, and stores trimmed text or booleans', () => {
    const fields = [
      text,
      { blockType: 'message', name: 'note' },
      { blockType: 'consent', name: 'c' },
    ]
    expect(inputFields(fields).map((f) => f.name)).toEqual(['name', 'c'])
    expect(normalize(text, '  Asha ')).toBe('Asha')
    expect(normalize({ blockType: 'consent', name: 'c' }, 'on')).toBe(true)
  })
})
