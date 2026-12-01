import type { ContactBlock } from '@/payload-types'
import { ENQUIRY_FORM } from '@/seed/forms'

/** Contact (reference/v7 d-contact-1): the corporate office and the visit request form. */
export const contactBlockSeed: ContactBlock = {
  blockType: 'contactBlock',
  officeLabel: 'Corporate office',
  address: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  formLabel: 'Register your interest',
  intro:
    'Whether you are looking for a home, a retreat or a workplace, our team will gladly arrange a private walkthrough.',
  form: ENQUIRY_FORM,
  careersLabel: 'Careers',
  careersText: 'Looking to join SILA Properties? See the open roles on the careers page.',
  section: {
    spacingTop: '160',
    spacingBottom: 'custom',
    customSpacing: { bottomDesktop: 183, bottomMobile: 72 },
  },
}
