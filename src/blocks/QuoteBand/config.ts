import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * A quote, centred (docs/DESIGN_INVENTORY.md, Home 7): the label, the quote in the display face
 * (sentence case, an approved exception), the attribution, the gradient line and a button, under
 * a strip of the maze pattern.
 */
export const QuoteBandBlock: Block = {
  slug: 'quoteBand',
  interfaceName: 'QuoteBandBlock',
  labels: { singular: 'Quote band', plural: 'Quote bands' },
  admin: { group: 'Content' },
  fields: [
    blockIntro('A quote set large and centred, with who said it and a button.'),
    { name: 'label', type: 'text', localized: true, admin: { description: 'e.g. "Our founder".' } },
    {
      name: 'quote',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'The words only: the quotation marks are added.' },
    },
    {
      name: 'attribution',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "Sahil Vora, Founder".' },
    },
    ctaField('cta', { defaultStyle: 'outline' }),
    {
      name: 'patternStrip',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'A strip of the maze pattern along the top, as on Home.' },
    },
    sectionSettingsWith({}),
  ],
}
