import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The careers application on a band (M7): the heading centred over the application form with
 * its CV upload, as the enquiry band. On /send-your-cv it's the open application; each role's
 * page shows the same form for that role. The form's words are Module Strings' (Careers).
 */
export const CareersApplyBlock: Block = {
  slug: 'careersApply',
  interfaceName: 'CareersApplyBlock',
  labels: { singular: 'Careers application', plural: 'Careers applications' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('The open application: a form with a CV upload, for any role.'),
    { name: 'label', type: 'text', localized: true, defaultValue: 'Open application' },
    {
      name: 'title',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'In capitals; a new line starts a new line.' },
    },
    { name: 'body', type: 'textarea', localized: true },
    sectionSettingsWith({ theme: 'ivory', spacingTop: '160', spacingBottom: '160' }),
  ],
}
