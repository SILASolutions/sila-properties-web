import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Open roles (reference/v7 d-careers-1, M7): a row per open job, from Jobs; a panel when there
 * are none; a line under the list. Filters only when asked for (the design draws none).
 */
export const JobsListBlock: Block = {
  slug: 'jobsList',
  interfaceName: 'JobsListBlock',
  labels: { singular: 'Jobs list', plural: 'Jobs lists' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Open roles, from Jobs, with a panel when there are none.'),
    blockHeader('stacked'),
    {
      type: 'row',
      fields: [
        {
          name: 'limit',
          type: 'number',
          min: 1,
          max: 50,
          defaultValue: 10,
          admin: { width: '50%' },
        },
        {
          name: 'filters',
          type: 'checkbox',
          label: 'Show filters',
          defaultValue: false,
          admin: {
            width: '50%',
            description:
              'Team, city and type filters over the roles. The design shows none; turn them on when there are many roles.',
          },
        },
      ],
    },
    {
      name: 'emptyText',
      type: 'text',
      localized: true,
      admin: { description: 'Shown on a panel when there is nothing to list.' },
    },
    ctaField('emptyCta', { required: false, defaultStyle: 'outline' }),
    {
      name: 'moreText',
      type: 'textarea',
      localized: true,
      admin: { description: 'A line under the list, e.g. pointing to SILA Group’s careers.' },
    },
    ctaField('moreCta', { required: false, defaultStyle: 'outline' }),
    sectionSettingsWith({ spacingTop: '160', spacingBottom: '160' }),
  ],
}
