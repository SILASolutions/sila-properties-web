import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Statements on cards (docs/DESIGN_INVENTORY.md, About 4, "Our philosophy"): the split heading,
 * then Ivory Stone cards, each a small label and a statement in the display face.
 */
export const StatementsBlock: Block = {
  slug: 'statements',
  interfaceName: 'StatementsBlock',
  labels: { singular: 'Statement cards', plural: 'Statement cards' },
  admin: { group: 'Content' },
  fields: [
    blockIntro('A heading, then short statements on cards, such as a vision and a purpose.'),
    blockHeader('split'),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      labels: { singular: 'Card', plural: 'Cards' },
      fields: [
        {
          name: 'label',
          type: 'text',
          localized: true,
          admin: { description: 'e.g. "Our vision".' },
        },
        { name: 'text', type: 'textarea', localized: true, required: true },
      ],
    },
    sectionSettingsWith({}),
  ],
}
