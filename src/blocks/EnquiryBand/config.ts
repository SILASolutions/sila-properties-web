import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The enquiry band at the end of a page (BLUEPRINT §6.4, block 34; the reference adds it to
 * every page but Contact): a title and line on the left, the quick form on the right, with a
 * division preselected. The form is a form-builder form; it sends with the forms pipeline (M8).
 */
export const EnquiryBandBlock: Block = {
  slug: 'enquiryBand',
  interfaceName: 'EnquiryBandBlock',
  labels: { singular: 'Enquiry band', plural: 'Enquiry bands' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('An enquiry form on a band, with a title and copy; a division can be preselected.'),
    { name: 'label', type: 'text', localized: true, defaultValue: 'Enquiry form' },
    { name: 'title', type: 'textarea', localized: true, required: true },
    { name: 'body', type: 'textarea', localized: true },
    { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'division',
          type: 'text',
          admin: {
            width: '50%',
            description: 'Preselects this option of the division field, e.g. "facilities".',
          },
        },
        {
          name: 'buttonLabel',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'Empty: the form’s own submit label.' },
        },
      ],
    },
    sectionSettingsWith({ theme: 'ivory', spacingTop: '160', spacingBottom: '160' }),
  ],
}
