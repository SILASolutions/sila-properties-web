import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { sectionsOf } from './legal-markdown'

const draft = (file: string) => sectionsOf(readFileSync(path.resolve('docs/legal', file), 'utf8'))
const words = (value: unknown) => JSON.stringify(value)

describe('the legal drafts as the CMS’s rich text', () => {
  it('makes a section per heading, up to the notes for counsel', () => {
    const { title, sections } = draft('privacy-policy.md')
    expect(title).toBe('Privacy Policy')
    expect(sections.map((section) => section.title)).toEqual([
      'Who we are',
      'What we collect, and why',
      'The basis for using it',
      'Who we share it with',
      'How long we keep it',
      'Your rights',
      'Children',
      'Keeping it safe',
      'Changes to this policy',
      'Contact',
    ])
    expect(words(sections)).not.toContain('Notes for counsel')
    expect(words(sections)).not.toContain('Draft for SILA')
  })

  it('turns the cookie tables into lists, a cookie an item', () => {
    const { sections } = draft('cookie-policy.md')
    const needed = sections.find((section) => section.title.startsWith('Cookies the website needs'))
    expect(words(needed)).toContain('"tag":"ul"')
    expect(words(needed)).toContain('sila-consent')
    expect(words(needed)).toContain('How long it lasts: 6 months')
    expect(words(needed)).not.toContain('|')
  })
})
