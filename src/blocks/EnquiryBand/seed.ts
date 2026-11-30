import type { EnquiryBandBlock } from '@/payload-types'
import { ENQUIRY_FORM } from '@/seed/forms'

/** Integrated Facility Management: the enquiry band with the division preselected. */
export const enquiryBandSeed: EnquiryBandBlock = {
  blockType: 'enquiryBand',
  label: 'Enquiry form',
  title: 'Speak to our Integrated Facility Management team about your site.',
  body: 'Tell us about your requirement and the right team will be in touch.',
  form: ENQUIRY_FORM,
  division: 'facilities',
  buttonLabel: 'Enquire Now',
  section: { theme: 'navy', spacingTop: '150', spacingBottom: '150' },
}
