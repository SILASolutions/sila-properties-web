import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** A headline and one or two buttons on a band (BLUEPRINT §6.4, block 36; the reference's `.ctab`). */
export const CTABandBlock: Block = {
  slug: 'ctaBand',
  interfaceName: 'CTABandBlock',
  labels: { singular: 'CTA band', plural: 'CTA bands' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('A headline with one or two buttons on a band.'),
    { name: 'headline', type: 'textarea', localized: true, required: true },
    {
      name: 'ctas',
      type: 'array',
      minRows: 1,
      maxRows: 2,
      labels: { singular: 'Button', plural: 'Buttons' },
      fields: [ctaField('cta', { defaultStyle: 'outline' })],
    },
    sectionSettingsWith({ theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
