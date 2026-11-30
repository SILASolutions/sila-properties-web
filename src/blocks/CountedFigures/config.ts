import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { figureFields } from '@/payload/fields/figure'
import { sectionSettingsWith } from '@/payload/fields/section-settings'
import { mediaField } from '@/payload/fields/stat-ref'

import { PATTERN_OPTIONS } from '../HeroField/config'

/**
 * A photo beside figures drawn as counted squares (BLUEPRINT §6.4, block 13; the SILA for
 * Change Foundation): each square stands for a unit, named under the squares.
 */
export const CountedFiguresBlock: Block = {
  slug: 'countedFigures',
  interfaceName: 'CountedFiguresBlock',
  labels: { singular: 'Counted figures', plural: 'Counted figures' },
  admin: { group: 'Numbers' },
  fields: [
    blockIntro('A photo beside figures, each one counted out in small squares.'),
    blockHeader('split'),
    mediaField('image'),
    { name: 'pattern', type: 'select', defaultValue: '0', options: PATTERN_OPTIONS },
    {
      name: 'figures',
      type: 'array',
      minRows: 1,
      maxRows: 3,
      fields: [
        ...figureFields(),
        {
          type: 'row',
          fields: [
            {
              name: 'squares',
              type: 'number',
              min: 1,
              max: 400,
              required: true,
              admin: { width: '25%' },
            },
            {
              name: 'columns',
              type: 'number',
              min: 4,
              max: 40,
              defaultValue: 24,
              admin: { width: '25%' },
            },
            {
              name: 'columnsMobile',
              type: 'number',
              min: 4,
              max: 30,
              defaultValue: 20,
              admin: { width: '25%' },
            },
            {
              name: 'accent',
              type: 'checkbox',
              defaultValue: true,
              label: 'Last square orange',
              admin: { width: '25%' },
            },
          ],
        },
        {
          name: 'unit',
          type: 'text',
          localized: true,
          admin: { description: 'e.g. "1 square = 10 children".' },
        },
      ],
    },
    sectionSettingsWith({ theme: 'navy', spacingTop: '150', spacingBottom: '150' }),
  ],
}
