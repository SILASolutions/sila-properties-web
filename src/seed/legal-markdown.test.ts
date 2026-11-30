import { describe, expect, it } from 'vitest'

import { sectionsOf } from './legal-markdown'

/**
 * A legal draft as counsel writes it (docs/legal/*.md once SILA Properties' drafts exist): a
 * title, a draft notice, sections, a table and the notes for counsel after a rule.
 */
const DRAFT = [
  '# Privacy Policy',
  '',
  '> Draft for review: not in force.',
  '',
  '## Who we are',
  '',
  'We develop residences, retreats and workplaces.',
  '',
  '## What we collect, and why',
  '',
  '- Your name and contact details, to answer an **enquiry**.',
  '- The project you ask about.',
  '',
  '### Cookies the website needs',
  '',
  '| Cookie | Set by | What it does | How long it lasts |',
  '| --- | --- | --- | --- |',
  '| `sila-consent` | This site | Remembers your cookie choices | 6 months |',
  '',
  '## Contact',
  '',
  'Write to us at the office.',
  '',
  '---',
  '',
  '## Notes for counsel',
  '',
  'Not for publication.',
].join('\n')

const words = (value: unknown) => JSON.stringify(value)

describe('a legal draft as the CMS’s rich text', () => {
  it('makes a section per heading, up to the notes for counsel', () => {
    const { title, sections } = sectionsOf(DRAFT)
    expect(title).toBe('Privacy Policy')
    expect(sections.map((section) => section.title)).toEqual([
      'Who we are',
      'What we collect, and why',
      'Contact',
    ])
    expect(words(sections)).not.toContain('Notes for counsel')
    expect(words(sections)).not.toContain('Draft for review')
  })

  it('turns a table into a list, a row an item, and keeps bold words', () => {
    const { sections } = sectionsOf(DRAFT)
    const collect = sections.find((section) => section.title.startsWith('What we collect'))
    expect(words(collect)).toContain('"tag":"ul"')
    expect(words(collect)).toContain('sila-consent')
    expect(words(collect)).toContain('How long it lasts: 6 months')
    expect(words(collect)).not.toContain('|')
    expect(words(collect)).toContain('"format":1')
  })
})
