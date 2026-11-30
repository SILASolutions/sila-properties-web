import type { Form } from '@/payload-types'

/**
 * The reference's enquiry form, as a form-builder form (M6 seeds it; M8 sends it). The division
 * select's values are the divisions' slugs, so a CTA's division preselects it.
 */

/** The consent box's page in fixtures; the seed swaps in the privacy page's id. */
export const PRIVACY_PAGE = 0
export const ENQUIRY_FORM: Form = {
  id: 1,
  title: 'Enquiry',
  fields: [
    {
      blockType: 'text',
      name: 'name',
      label: 'Name',
      placeholder: 'Your name',
      width: 50,
      required: true,
    },
    { blockType: 'text', name: 'company', label: 'Company', placeholder: 'Company', width: 50 },
    {
      blockType: 'email',
      name: 'email',
      label: 'Email',
      placeholder: 'name@company.com',
      width: 50,
      required: true,
    },
    { blockType: 'text', name: 'phone', label: 'Phone', placeholder: '+91', width: 50 },
    {
      blockType: 'select',
      name: 'division',
      label: 'Division of Interest',
      placeholder: 'Choose a division',
      width: 100,
      options: [
        { label: 'Facilities', value: 'facilities' },
        { label: 'Advisory', value: 'advisory' },
        { label: 'Equipment', value: 'equipment' },
        { label: 'Food', value: 'food' },
        { label: 'Careers', value: 'careers' },
      ],
    },
    {
      blockType: 'textarea',
      name: 'message',
      label: 'Message',
      placeholder: 'Tell us about your site, asset or portfolio',
      width: 100,
    },
    // Not in the reference (BLUEPRINT §8.1, ADR-0010). The seed points it at the privacy page.
    {
      blockType: 'consent',
      name: 'consent',
      width: 100,
      label:
        'I agree that my details may be used to answer this enquiry, as described in the {privacy}.',
      linkLabel: 'privacy notice',
      page: PRIVACY_PAGE,
    },
  ],
  submitButtonLabel: 'Submit',
  // Empty, so UI Strings' thank-you greets the visitor by name, as the reference does.
  confirmationMessage: null,
  confirmationType: 'message',
  // Sales adds the default and each division's inbox before launch (ADR-0010).
  routing: { rules: [], to: [] },
  autoReply: {
    enabled: true,
    subject: 'We have received your enquiry',
    body: 'Dear {name},\n\nThank you for writing to {site}. Your enquiry has reached the right team, and they will be in touch shortly.\n\n{site}',
  },
  turnstile: true,
  updatedAt: '2026-11-05T00:00:00.000Z',
  createdAt: '2026-11-05T00:00:00.000Z',
}
