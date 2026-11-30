import type { ContactBlock } from '@/payload-types'
import { ENQUIRY_FORM } from '@/seed/forms'

/** Contact: the office, the enquiry form and the careers note. */
export const contactBlockSeed: ContactBlock = {
  blockType: 'contactBlock',
  officeLabel: 'Corporate office',
  address: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  formLabel: 'Enquiry form',
  intro: 'Tell us about your requirement and the right team will be in touch.',
  form: ENQUIRY_FORM,
  careersLabel: 'Careers',
  careersText:
    'Interested in joining SILA? Select Careers in the form above and share a short note about yourself.',
  section: {
    spacingTop: '150',
    spacingBottom: 'custom',
    customSpacing: { bottomDesktop: 183, bottomMobile: 72 },
  },
}
