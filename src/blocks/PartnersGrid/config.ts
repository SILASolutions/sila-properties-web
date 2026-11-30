import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The partners, by discipline (docs/DESIGN_INVENTORY.md, People 4): the heading, then a grid of
 * cells on a light panel ruled 1px apart, each the discipline, the partner's logo (or its name in
 * the display face) and the project.
 */
export const PartnersGridBlock: Block = {
  slug: 'partnersGrid',
  interfaceName: 'PartnersGridBlock',
  labels: { singular: 'Partners grid', plural: 'Partners grids' },
  admin: { group: 'People' },
  fields: [
    blockIntro('The partners we build with: each one’s discipline, logo or name, and project.'),
    blockHeader('stacked'),
    {
      name: 'partners',
      type: 'array',
      labels: { singular: 'Partner', plural: 'Partners' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'discipline',
              type: 'text',
              localized: true,
              admin: { width: '50%', description: 'e.g. "Architecture".' },
            },
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
          ],
        },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Without one, the name shows in the display face.' },
        },
        {
          name: 'project',
          type: 'text',
          localized: true,
          admin: { description: 'The project they worked on, e.g. "SILA Tower".' },
        },
      ],
    },
    sectionSettingsWith({ theme: 'ivory' }),
  ],
}
