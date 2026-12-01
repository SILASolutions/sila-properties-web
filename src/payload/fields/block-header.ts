import type { GroupField } from 'payload'

import { ctaField } from './cta'

export type HeaderLayout = 'split' | 'stacked' | 'wide' | 'caption' | 'none'

const LAYOUTS: { label: string; value: HeaderLayout }[] = [
  { label: 'Split: title left, copy right', value: 'split' },
  { label: 'Stacked: label and title, with an optional diagram beside', value: 'stacked' },
  { label: 'Wide: label, title and lede stacked at reading width', value: 'wide' },
  { label: 'Caption only: a small line above the content', value: 'caption' },
  { label: 'None', value: 'none' },
]

/**
 * A block's heading (the reference's section headers): a label with its square, a title, a
 * lede, body copy and a call to action. Every block that has one uses the same fields, so
 * editors learn them once; `defaultLayout` picks the reference's arrangement for that block.
 */
export function blockHeader(defaultLayout: HeaderLayout = 'split'): GroupField {
  return {
    name: 'header',
    type: 'group',
    label: 'Heading',
    interfaceName: 'BlockHeader',
    fields: [
      { name: 'layout', type: 'select', defaultValue: defaultLayout, options: LAYOUTS },
      {
        name: 'label',
        type: 'text',
        localized: true,
        admin: { description: 'The small line with the square, e.g. "Who we are".' },
      },
      {
        name: 'title',
        type: 'textarea',
        localized: true,
        admin: { description: 'Shown in capitals. A line break here starts a new line.' },
      },
      {
        name: 'sub',
        type: 'text',
        localized: true,
        admin: {
          description: 'The small capitals under the title, e.g. "One principle, every project".',
        },
      },
      {
        type: 'row',
        fields: [
          {
            name: 'compactTitle',
            type: 'checkbox',
            label: 'Smaller title on phones',
            admin: { width: '33%' },
          },
          {
            name: 'wideTitle',
            type: 'checkbox',
            label: 'Title across the full width',
            admin: { width: '33%' },
          },
          {
            name: 'titleWidth',
            type: 'number',
            min: 200,
            max: 1400,
            admin: {
              width: '33%',
              description:
                'Wide layout only: how wide the title may run, in design pixels on a 1440-wide laptop design (900 if empty).',
            },
          },
        ],
      },
      {
        name: 'lede',
        type: 'textarea',
        localized: true,
        admin: { description: 'The larger first paragraph.' },
      },
      {
        name: 'body',
        type: 'textarea',
        localized: true,
        admin: {
          description:
            'Smaller copy under the lede. Separate paragraphs with a blank line. Figures: {{stat:key}}.',
        },
      },
      ctaField('cta', { required: false }),
    ],
  }
}
