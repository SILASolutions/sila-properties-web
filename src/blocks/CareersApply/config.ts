import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The careers application on a band (M9, BLUEPRINT §8.2): a title and copy on the left, the
 * application form with its CV upload on the right. On /careers it's the open application; each
 * job's page shows the same form for that role. The form's words are UI Strings' (Careers).
 */
export const CareersApplyBlock: Block = {
  slug: 'careersApply',
  interfaceName: 'CareersApplyBlock',
  labels: { singular: 'Careers application', plural: 'Careers applications' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('The open application: a form with a CV upload, for any role.'),
    { name: 'label', type: 'text', localized: true, defaultValue: 'Open application' },
    { name: 'title', type: 'textarea', localized: true, required: true },
    { name: 'body', type: 'textarea', localized: true },
    sectionSettingsWith({ theme: 'ivory', spacingTop: '160', spacingBottom: '160' }),
  ],
}
