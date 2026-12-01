import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'
import { mediaField } from '@/payload/fields/stat-ref'

import { PATTERN_OPTIONS } from '../HeroField/config'

/**
 * Items in three to five columns, each under a rule, optionally with a photo (BLUEPRINT §6.4,
 * block 17; what keeps quality up, SILA Engage).
 */
export const ItemGridBlock: Block = {
  slug: 'itemGrid',
  interfaceName: 'ItemGridBlock',
  labels: { singular: 'Item grid', plural: 'Item grids' },
  admin: { group: 'Lists' },
  fields: [
    blockIntro(
      'Items in three to five columns, each with a title, text and an optional photo or diagram.',
    ),
    blockHeader('caption'),
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          type: 'number',
          min: 2,
          max: 5,
          defaultValue: 3,
          admin: { width: '50%' },
        },
        {
          name: 'photos',
          type: 'checkbox',
          label: 'Each item has a photo above it',
          admin: {
            width: '50%',
            style: { alignSelf: 'flex-end' },
            description: 'An item without its photo yet shows an empty frame.',
          },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        {
          type: 'row',
          fields: [
            { ...mediaField('image', { required: false }), admin: { width: '70%' } },
            {
              name: 'pattern',
              type: 'select',
              defaultValue: '0',
              options: PATTERN_OPTIONS,
              admin: { width: '30%' },
            },
          ],
        },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: 'none' }),
  ],
}
