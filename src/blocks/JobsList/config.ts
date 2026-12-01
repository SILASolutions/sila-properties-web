import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** Open jobs with filters and a "no openings" state (BLUEPRINT §6.4, block 32). Completed in M9; until then it lists open jobs. */
export const JobsListBlock: Block = {
  slug: 'jobsList',
  interfaceName: 'JobsListBlock',
  labels: { singular: 'Jobs list', plural: 'Jobs lists' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Open jobs, from Jobs, with filters and a message when there are none.'),
    blockHeader('stacked'),
    {
      type: 'row',
      fields: [
        {
          name: 'division',
          type: 'relationship',
          relationTo: 'divisions',
          admin: { width: '50%', description: 'Only this division’s jobs. Empty: all.' },
        },
        {
          name: 'limit',
          type: 'number',
          min: 1,
          max: 50,
          defaultValue: 10,
          admin: { width: '50%' },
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
