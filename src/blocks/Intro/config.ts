import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'
import { statRef } from '@/payload/fields/stat-ref'

/**
 * A division page's intro (BLUEPRINT §6.4, block 6): a label, a large lead, body copy, and
 * optionally a pair of figures (Advisory's 2014 and 2018) or two option cards (MHE's leases).
 */
export const IntroBlock: Block = {
  slug: 'intro',
  interfaceName: 'IntroBlock',
  labels: { singular: 'Intro', plural: 'Intros' },
  admin: { group: 'Content' },
  fields: [
    blockIntro(
      'A label, a lead paragraph and body copy, with an optional pair of figures, to open a division’s page.',
    ),
    { name: 'label', type: 'text', localized: true, defaultValue: 'Intro' },
    { name: 'lead', type: 'textarea', localized: true, required: true },
    { name: 'body', type: 'textarea', localized: true },
    {
      name: 'extra',
      type: 'select',
      defaultValue: 'none',
      options: [
        { label: 'Nothing else', value: 'none' },
        { label: 'Two figures', value: 'figures' },
        { label: 'Two option cards', value: 'options' },
      ],
    },
    {
      name: 'figures',
      type: 'array',
      maxRows: 2,
      admin: {
        condition: (_, siblingData) => siblingData?.extra === 'figures',
        description: 'A figure from Figures, or a plain value such as a year.',
      },
      fields: [
        statRef('stat', { required: false }),
        {
          name: 'value',
          type: 'text',
          localized: true,
          admin: { description: 'Used when no figure is picked. Years and dates stay plain text.' },
        },
        { name: 'label', type: 'text', localized: true, required: true },
      ],
    },
    {
      name: 'options',
      type: 'array',
      maxRows: 2,
      admin: { condition: (_, siblingData) => siblingData?.extra === 'options' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'with',
          options: [
            { label: 'Two squares, one orange (with)', value: 'with' },
            { label: 'One square and an outline (without)', value: 'without' },
          ],
        },
      ],
    },
    sectionSettingsWith({ spacingBottom: 'none' }),
  ],
}
