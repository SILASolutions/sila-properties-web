import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * A numbered list in columns (BLUEPRINT §6.4, block 14): sectors, equipment, client names.
 * Items are typed here or read from Sectors or Clients; the link after it is the heading's CTA.
 */
export const NumberedListBlock: Block = {
  slug: 'numberedList',
  interfaceName: 'NumberedListBlock',
  labels: { singular: 'Numbered list', plural: 'Numbered lists' },
  admin: { group: 'Lists' },
  fields: [
    blockIntro('A numbered list in columns, typed in or taken from Sectors or Clients.'),
    blockHeader('wide'),
    {
      name: 'source',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'Typed here', value: 'manual' },
        { label: 'From Sectors', value: 'sectors' },
        { label: 'From Clients', value: 'clients' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      admin: { condition: (_, siblingData) => siblingData?.source === 'manual' },
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          type: 'number',
          min: 1,
          max: 3,
          defaultValue: 2,
          admin: { width: '33%' },
        },
        {
          name: 'rows',
          type: 'number',
          min: 1,
          admin: { width: '33%', description: 'Per column. Empty: as many as fit.' },
        },
        {
          name: 'size',
          type: 'select',
          defaultValue: 'b22',
          options: [
            { label: 'Body (22)', value: 'b22' },
            { label: 'Large (40)', value: 't40' },
          ],
          admin: { width: '34%' },
        },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: 'none' }),
  ],
}
