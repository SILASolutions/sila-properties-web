import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * A centred statement (docs/DESIGN_INVENTORY.md, Home 3): the label over the gradient line, the
 * title in lines with small photo windows set inside them, a sub-label, a lede and a button.
 */
export const StatementBlock: Block = {
  slug: 'statement',
  interfaceName: 'StatementBlock',
  labels: { singular: 'Statement', plural: 'Statements' },
  admin: { group: 'Content' },
  fields: [
    blockIntro(
      'A centred statement in large capitals, with small photos set into its lines, then a short line and a button.',
    ),
    { name: 'label', type: 'text', localized: true },
    {
      name: 'lines',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      labels: { singular: 'Line', plural: 'Lines' },
      admin: {
        description:
          'Each line of the title: the words before the photo, the photo (optional), and the words after it. In capitals.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'before', type: 'text', localized: true, admin: { width: '50%' } },
            { name: 'after', type: 'text', localized: true, admin: { width: '50%' } },
          ],
        },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'sub',
      type: 'text',
      localized: true,
      admin: { description: 'The small capitals under the title.' },
    },
    { name: 'lede', type: 'textarea', localized: true },
    ctaField('cta', { defaultStyle: 'outline' }),
    sectionSettingsWith({}),
  ],
}
