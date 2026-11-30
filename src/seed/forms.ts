import type { Form } from '@/payload-types'

import { PROJECTS } from './projects'

/**
 * The design's enquiry form ("Register your interest", reference/v7), as a form-builder form.
 * The preferred visit date is a text field until M6 gives leads their visit fields, and the
 * "I am a" choices are placeholders for the owner to confirm (ADR-0001).
 */

/** The consent box's page in fixtures; the seed swaps in the privacy page's id. */
export const PRIVACY_PAGE = 0
export const ENQUIRY_FORM: Form = {
  id: 1,
  title: 'Enquiry',
  fields: [
    { blockType: 'text', name: 'name', label: 'Full name', width: 33, required: true },
    { blockType: 'email', name: 'email', label: 'Email address', width: 33, required: true },
    {
      blockType: 'text',
      name: 'phone',
      label: 'Phone number',
      placeholder: '+91',
      width: 33,
      required: true,
    },
    {
      blockType: 'select',
      name: 'iAm',
      label: 'I am a',
      placeholder: 'I am a',
      width: 33,
      required: true,
      options: [
        { label: 'Home buyer', value: 'home-buyer' },
        { label: 'Investor', value: 'investor' },
        { label: 'Business occupier', value: 'occupier' },
        { label: 'Channel partner', value: 'channel-partner' },
        { label: 'Landowner', value: 'landowner' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      blockType: 'select',
      name: 'project',
      label: 'Select your project',
      placeholder: 'Select your project',
      width: 33,
      required: true,
      options: PROJECTS.map((project) => ({ label: project.name, value: project.slug })),
    },
    {
      blockType: 'text',
      name: 'visitDate',
      label: 'Preferred visit date',
      placeholder: 'DD / MM / YYYY',
      width: 33,
    },
    {
      blockType: 'textarea',
      name: 'message',
      label: 'Message',
      placeholder: 'Anything we should know before your visit?',
      width: 100,
    },
    {
      blockType: 'consent',
      name: 'consent',
      width: 100,
      label:
        'I agree to be contacted by SILA Properties by phone, SMS, WhatsApp or email about my enquiry, even if my number is registered on the DND/NCPR list. Read our {privacy}.',
      linkLabel: 'Privacy Policy',
      page: PRIVACY_PAGE,
    },
  ],
  submitButtonLabel: 'Request a visit',
  confirmationMessage: null,
  // The design's sent state is its own screen (reference/v7 d-sent-1): the thank-you page.
  confirmationType: 'redirect',
  redirect: { url: '/thank-you' },
  // Routed by the project chosen (ADR-0006): sales adds a rule per project, and the default
  // inboxes, before launch.
  routing: { field: 'project', rules: [], to: [] },
  autoReply: {
    enabled: true,
    subject: 'We have received your enquiry',
    body: 'Dear {name},\n\nThank you for writing to {site}. A member of our team will be in touch to arrange your visit.\n\n{site}',
  },
  turnstile: true,
  updatedAt: '2026-11-30T00:00:00.000Z',
  createdAt: '2026-11-30T00:00:00.000Z',
}
