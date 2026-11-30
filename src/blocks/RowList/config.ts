import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Ruled rows, title left and copy right (BLUEPRINT §6.4, block 16; advisory services, how we
 * serve). A row can carry a price scale; a stacked heading can carry the 4M model beside it.
 */
export const RowListBlock: Block = {
  slug: 'rowList',
  interfaceName: 'RowListBlock',
  labels: { singular: 'Row list', plural: 'Row lists' },
  admin: { group: 'Lists' },
  fields: [
    blockIntro('Ruled rows, each with a title and text, and an optional price scale.'),
    blockHeader('stacked'),
    {
      name: 'aside',
      type: 'select',
      defaultValue: 'none',
      options: [
        { label: 'Nothing beside the title', value: 'none' },
        { label: 'The 4M model', value: 'model4m' },
      ],
      admin: { description: 'Stacked heading only.' },
    },
    {
      name: 'model',
      type: 'group',
      admin: { condition: (_, siblingData) => siblingData?.aside === 'model4m' },
      fields: [
        {
          name: 'label',
          type: 'text',
          localized: true,
          admin: { description: 'Names the diagram for screen readers, e.g. "The 4M Model".' },
        },
        {
          name: 'cells',
          type: 'array',
          maxRows: 4,
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'word',
                  type: 'text',
                  localized: true,
                  required: true,
                  admin: { width: '40%', description: 'Its first letter is drawn large.' },
                },
                { name: 'text', type: 'text', localized: true, admin: { width: '60%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'rows',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        {
          name: 'attachment',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'Nothing', value: 'none' },
            { label: 'Price scale', value: 'priceScale' },
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => siblingData?.attachment === 'priceScale' },
          fields: [
            {
              name: 'from',
              type: 'text',
              localized: true,
              admin: { width: '50%', description: 'e.g. {{stat:meal-from}}' },
            },
            {
              name: 'to',
              type: 'text',
              localized: true,
              admin: { width: '50%', description: 'e.g. {{stat:meal-to}}' },
            },
          ],
        },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
