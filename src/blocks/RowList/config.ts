import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Ruled rows, title left and copy right.
 */
export const RowListBlock: Block = {
  slug: 'rowList',
  interfaceName: 'RowListBlock',
  labels: { singular: 'Row list', plural: 'Row lists' },
  admin: { group: 'Lists' },
  fields: [
    blockIntro('Ruled rows, each with a title and text.'),
    blockHeader('stacked'),
    {
      name: 'rows',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
