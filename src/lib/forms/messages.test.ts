import { describe, expect, it } from 'vitest'

import { type FormStrings, messageFor, thanksFor } from './messages'

const strings = new Proxy({}, { get: (_, key) => String(key) }) as FormStrings

describe('messageFor', () => {
  it('uses the reference’s lines for the name and the email', () => {
    expect(messageFor({ blockType: 'text', name: 'name' }, 'required', strings)).toBe(
      'nameRequired',
    )
    expect(messageFor({ blockType: 'email', name: 'email' }, 'required', strings)).toBe(
      'emailInvalid',
    )
    expect(messageFor({ blockType: 'email', name: 'email' }, 'email', strings)).toBe('emailInvalid')
  })

  it('has a line for every other code', () => {
    const field = { blockType: 'text', name: 'company' }
    expect(messageFor(field, 'required', strings)).toBe('required')
    expect(messageFor(field, 'tooLong', strings)).toBe('tooLong')
    expect(messageFor({ blockType: 'select', name: 'division' }, 'option', strings)).toBe(
      'optionInvalid',
    )
    expect(messageFor({ blockType: 'number', name: 'sites' }, 'number', strings)).toBe(
      'numberInvalid',
    )
    expect(messageFor({ blockType: 'consent', name: 'consent' }, 'consent', strings)).toBe(
      'consentRequired',
    )
  })
})

describe('thanksFor', () => {
  const template = 'Thank you, {name}. The right team will be in touch.'

  it('thanks the visitor by first name, as the reference does', () => {
    expect(thanksFor(template, '  Asha Rao ')).toBe(
      'Thank you, Asha. The right team will be in touch.',
    )
  })

  it('leaves the name out when there is none', () => {
    expect(thanksFor(template, '')).toBe('Thank you. The right team will be in touch.')
  })
})
