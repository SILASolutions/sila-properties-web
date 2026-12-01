import type { Field } from 'payload'

import { mediaField } from '@/payload/fields/stat-ref'

/**
 * An image pair (the reference's `.pics`: two photos on the 12 columns) or a photo strip
 * (`.strip`: up to eight squares). Used by the ImagePair block and inside Split.
 */
export function picturesFields({ optional }: { optional: boolean }): Field[] {
  return [
    {
      name: 'pictures',
      type: 'select',
      defaultValue: optional ? 'none' : 'pair',
      options: [
        ...(optional ? [{ label: 'None', value: 'none' }] : []),
        { label: 'Image pair', value: 'pair' },
        { label: 'Photo strip (up to eight squares)', value: 'strip' },
        { label: 'One wide photo, across the content', value: 'wide' },
      ],
    },
    {
      name: 'images',
      type: 'array',
      maxRows: 8,
      labels: { singular: 'Image', plural: 'Images' },
      admin: {
        condition: (_, siblingData) =>
          Boolean(siblingData?.pictures && siblingData.pictures !== 'none'),
        description:
          'Image pair: two images, narrow then wide (phones show the second only). Photo strip: up to eight.',
      },
      fields: [
        mediaField('image'),
        {
          type: 'row',
          fields: [
            {
              name: 'columns',
              type: 'number',
              min: 1,
              max: 12,
              admin: {
                width: '50%',
                description: 'Image pair: columns of 12 (default 4 then 8).',
              },
            },
            {
              name: 'pattern',
              type: 'select',
              defaultValue: '0',
              options: ['0', '1', '2', '3'],
              admin: { width: '25%', description: 'The halftone pattern it reveals through.' },
            },
            {
              name: 'height',
              type: 'number',
              min: 200,
              max: 1200,
              admin: {
                width: '25%',
                description: 'One wide photo: its height in frame px (the design: 600 to 636).',
              },
            },
          ],
        },
      ],
    },
  ]
}
