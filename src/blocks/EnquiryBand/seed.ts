import type { EnquiryBandBlock } from '@/payload-types'
import { ENQUIRY_FORM } from '@/seed/forms'

/** The enquiry form that ends the pages (reference/v7, "Register your interest"). */
export const enquiryBandSeed: EnquiryBandBlock = {
  blockType: 'enquiryBand',
  label: 'Register your interest',
  title: 'TELL US WHAT\nYOU’RE LOOKING FOR',
  body: 'Whether you are looking for a home, a retreat or a workplace, our team will gladly arrange a private walkthrough.',
  form: ENQUIRY_FORM,
  division: null,
  buttonLabel: 'Request a visit',
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '120' },
}
