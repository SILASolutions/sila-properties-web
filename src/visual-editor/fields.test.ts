import type { Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { getAt, imagesOf, listsOf, setAt, textsOf, toSchema } from './fields'

const FIELDS: Field[] = [
  { name: 'blockIntro', type: 'ui', admin: {} } as unknown as Field,
  {
    name: 'header',
    type: 'group',
    label: 'Heading',
    fields: [
      { name: 'label', type: 'text' },
      { name: 'title', type: 'textarea', label: 'Title' },
    ],
  },
  {
    name: 'rows',
    type: 'array',
    label: 'Rows',
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'title', type: 'text' },
          { name: 'text', type: 'textarea' },
        ],
      },
    ],
  },
  { name: 'image', type: 'upload', relationTo: 'media' },
  { name: 'hidden', type: 'text', admin: { hidden: true } },
  {
    name: 'section',
    type: 'group',
    fields: [{ name: 'theme', type: 'select', options: [] }],
  } as Field,
]

const DATA = {
  header: { label: 'Who we are', title: 'INTEGRATED.' },
  rows: [{ title: 'Audits', text: 'Final checks.' }, { title: 'Handover' }],
  image: 13,
}

describe('the editor’s view of a section', () => {
  const schema = toSchema(FIELDS)

  it('names its words by where they sit, leaving out design settings and hidden fields', () => {
    const texts = textsOf(schema, DATA, 'layout.1')
    expect(texts.map((t) => [t.path, t.label, t.value])).toEqual([
      ['layout.1.header.label', 'Heading › Label', 'Who we are'],
      ['layout.1.header.title', 'Heading › Title', 'INTEGRATED.'],
      ['layout.1.rows.0.title', 'Rows 1 › Title', 'Audits'],
      ['layout.1.rows.0.text', 'Rows 1 › Text', 'Final checks.'],
      ['layout.1.rows.1.title', 'Rows 2 › Title', 'Handover'],
      ['layout.1.rows.1.text', 'Rows 2 › Text', ''],
    ])
  })

  it('lists its pictures and its lists', () => {
    expect(imagesOf(schema, DATA, 'layout.1')).toEqual([
      { path: 'layout.1.image', label: 'Image', id: 13 },
    ])
    expect(listsOf(schema, DATA, 'layout.1')).toEqual([
      { path: 'layout.1.rows', label: 'Rows', count: 2 },
    ])
  })

  it('reads and changes a value by its place, sharing everything else', () => {
    const page = { title: 'About', layout: [{ blockType: 'hero' }, DATA] }
    expect(getAt(page, 'layout.1.rows.0.title')).toBe('Audits')
    const next = setAt(page, 'layout.1.rows.1.text', 'Design review.')
    expect(getAt(next, 'layout.1.rows.1.text')).toBe('Design review.')
    expect(getAt(page, 'layout.1.rows.1.text')).toBeUndefined()
    expect(next.layout[0]).toBe(page.layout[0])
    expect(getAt(setAt({}, 'a.b', 1), 'a.b')).toBe(1)
  })
  it('names a list’s rows as one of it, and leaves out a group that is all a row holds', () => {
    const buttons = toSchema([
      {
        name: 'ctas',
        type: 'array',
        labels: { singular: 'Button', plural: 'Buttons' },
        fields: [{ name: 'cta', type: 'group', fields: [{ name: 'label', type: 'text' }] }],
      },
    ] as Field[])
    const data = { ctas: [{ cta: { label: 'Enquire now' } }] }
    expect(textsOf(buttons, data, 'layout.0').map((t) => t.label)).toEqual(['Button 1 › Label'])
    expect(listsOf(buttons, data, 'layout.0')[0]?.label).toBe('Buttons')
  })
  it('leaves a link’s file out of the photos: it’s a document to download', () => {
    const withLink = toSchema([
      { name: 'image', type: 'upload', relationTo: 'media' },
      {
        name: 'cta',
        type: 'group',
        fields: [{ name: 'file', type: 'upload', relationTo: 'media' }],
      },
    ] as Field[])
    const found = imagesOf(withLink, { image: 7, cta: { file: 9 } }, 'layout.0')
    expect(found.map((f) => f.path)).toEqual(['layout.0.image'])
  })
})
