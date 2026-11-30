import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The contact page's body (BLUEPRINT §6.4, block 35): the office address, the enquiry form and a
 * note for job seekers. The form is a form-builder form; it sends with the forms pipeline (M8).
 */
export const ContactBlockBlock: Block = {
  slug: 'contactBlock',
  interfaceName: 'ContactBlock',
  labels: { singular: 'Contact', plural: 'Contact blocks' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro(
      'The contact section: the office address, an enquiry form and a note about careers.',
    ),
    {
      type: 'row',
      fields: [
        { name: 'officeLabel', type: 'text', localized: true, admin: { width: '40%' } },
        {
          name: 'address',
          type: 'textarea',
          localized: true,
          admin: { width: '60%', description: 'Empty: the address in Site Settings.' },
        },
      ],
    },
    { name: 'formLabel', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
    {
      type: 'row',
      fields: [
        { name: 'careersLabel', type: 'text', localized: true, admin: { width: '40%' } },
        { name: 'careersText', type: 'textarea', localized: true, admin: { width: '60%' } },
      ],
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: 'custom' }),
  ],
}
