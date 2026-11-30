import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Services in titled groups (BLUEPRINT §6.4, block 15; IFM's services), with composition
 * squares beside the title. Counts come from the lists themselves.
 */
export const GroupedServicesBlock: Block = {
  slug: 'groupedServices',
  interfaceName: 'GroupedServicesBlock',
  labels: { singular: 'Grouped services', plural: 'Grouped services' },
  admin: { group: 'Lists' },
  fields: [
    blockIntro('Services in titled groups, with optional composition squares.'),
    blockHeader('stacked'),
    {
      name: 'composition',
      type: 'checkbox',
      defaultValue: true,
      label: 'Composition squares beside the title',
    },
    {
      name: 'summary',
      type: 'text',
      localized: true,
      defaultValue: '{services} services, {groupsInWords} groups.',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.composition),
        description:
          'Under the squares. {services}: all items; {groups} or {groupsInWords}: the groups.',
      },
    },
    {
      name: 'countLabel',
      type: 'text',
      localized: true,
      defaultValue: '{count} services',
      admin: { description: 'Under each group’s title; {count} is its number of items.' },
    },
    {
      name: 'groups',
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
              admin: { width: '50%' },
            },
            {
              name: 'shortTitle',
              type: 'text',
              localized: true,
              admin: { width: '30%', description: 'Under the squares, e.g. "Soft".' },
            },
            {
              name: 'columns',
              type: 'number',
              min: 1,
              max: 2,
              defaultValue: 1,
              admin: { width: '20%' },
            },
          ],
        },
        {
          name: 'items',
          type: 'array',
          minRows: 1,
          fields: [{ name: 'text', type: 'text', localized: true, required: true }],
        },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
