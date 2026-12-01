import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The thank-you screen after an enquiry (docs/DESIGN_INVENTORY.md, "sent"; reference/v7
 * d-sent-1): the brand's copper square, the title, a line and two buttons, centred on a full
 * screen of Burgundy.
 */
export const ThankYouBlock: Block = {
  slug: 'thankYou',
  interfaceName: 'ThankYouBlock',
  labels: { singular: 'Thank you', plural: 'Thank yous' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('A full screen to thank a visitor after a form: the square, a title and buttons.'),
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
      admin: { description: 'In capitals, e.g. "THANK YOU".' },
    },
    { name: 'body', type: 'textarea', localized: true },
    {
      name: 'ctas',
      type: 'array',
      maxRows: 2,
      labels: { singular: 'Button', plural: 'Buttons' },
      fields: [ctaField('cta', { defaultStyle: 'outline' })],
    },
    sectionSettingsWith({ theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
