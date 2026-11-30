import type { Block } from 'payload'

import { GLYPHS } from '@/motion/diagrams/ValueGlyph'
import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** Values, each with its small diagram (BLUEPRINT §6.4, block 18; "A shared code of conduct"). */
export const ValuesBlock: Block = {
  slug: 'values',
  interfaceName: 'ValuesBlock',
  labels: { singular: 'Values', plural: 'Values' },
  admin: { group: 'Lists' },
  fields: [
    blockIntro('The values in a row, each with a title, a line of text and its small diagram.'),
    blockHeader('split'),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              localized: true,
              required: true,
              admin: { width: '60%' },
            },
            {
              name: 'diagram',
              type: 'select',
              required: true,
              defaultValue: 'Discovery',
              options: GLYPHS.map((name) => ({ label: name, value: name })),
              admin: { width: '40%' },
            },
          ],
        },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: 'none' }),
  ],
}
