import type { Block, Field } from 'payload'

import { EMAIL } from '@/lib/forms/rules'

import { salesField } from '../access/roles'

/**
 * What the form builder's forms gain in M8 (BLUEPRINT §8.1): where enquiries are emailed, the
 * auto-reply to the visitor, the bot check, and a consent box. Sales edits them.
 */

/** A list of email addresses (a text field with many values). */
const emailList = (value: unknown) => {
  const wrong = (Array.isArray(value) ? value : []).filter((v) => !EMAIL.test(String(v)))
  return wrong.length ? `Not an email address: ${wrong.join(', ')}` : true
}

export const routingField: Field = {
  name: 'routing',
  type: 'group',
  label: 'Who receives these enquiries',
  // The inboxes are internal: forms are public (the site renders them), the rules and inboxes
  // aren't. The field it routes on is public: the site preselects it from the address.
  admin: {
    description:
      'Each enquiry is emailed to the inboxes of the first rule that matches the option chosen in the form’s routing field (division, unless set below), or else to the default inboxes.',
  },
  fields: [
    {
      name: 'field',
      type: 'text',
      defaultValue: 'division',
      label: 'Route on the field',
      admin: {
        description:
          'The name of the form field whose choice picks the rule, e.g. "division" or "project".',
      },
    },
    {
      name: 'rules',
      type: 'array',
      labels: { singular: 'Rule', plural: 'Rules' },
      access: { read: salesField },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'option',
              type: 'text',
              required: true,
              admin: {
                width: '35%',
                description: 'An option’s value in that field, such as facilities or inner-circle.',
              },
            },
            {
              name: 'to',
              type: 'text',
              hasMany: true,
              required: true,
              label: 'Inboxes',
              validate: emailList as never,
              admin: { width: '65%' },
            },
          ],
        },
      ],
    },
    {
      name: 'to',
      type: 'text',
      hasMany: true,
      label: 'Default inboxes',
      access: { read: salesField },
      validate: emailList as never,
      admin: { description: 'For enquiries no rule matches.' },
    },
  ],
}

export const autoReplyField: Field = {
  name: 'autoReply',
  type: 'group',
  label: 'Auto-reply',
  access: { read: salesField },
  admin: {
    description: 'Sent to the visitor. {name} becomes their first name and {site} the site’s name.',
  },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Send an auto-reply', defaultValue: true },
    {
      name: 'subject',
      type: 'text',
      localized: true,
      defaultValue: 'We have received your enquiry',
      admin: { condition: (_, siblings) => Boolean(siblings?.enabled) },
    },
    {
      name: 'body',
      type: 'textarea',
      localized: true,
      defaultValue:
        'Dear {name},\n\nThank you for writing to {site}. Your enquiry has reached the right team, and they will be in touch shortly.\n\n{site}',
      admin: { condition: (_, siblings) => Boolean(siblings?.enabled), rows: 8 },
    },
  ],
}

export const turnstileField: Field = {
  name: 'turnstile',
  type: 'checkbox',
  label: 'Check for bots (Cloudflare Turnstile)',
  defaultValue: true,
  admin: {
    position: 'sidebar',
    description: 'Every public form should keep this on. The honeypot and rate limit always apply.',
  },
}

/** A required consent box whose label links to the privacy notice (BLUEPRINT §8.1). */
export const ConsentField: Block = {
  slug: 'consent',
  labels: { singular: 'Consent', plural: 'Consent boxes' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          defaultValue: 'consent',
          admin: { width: '50%' },
        },
        { name: 'width', type: 'number', defaultValue: 100, admin: { width: '50%' } },
      ],
    },
    {
      name: 'label',
      type: 'textarea',
      required: true,
      localized: true,
      defaultValue:
        'I agree that my details may be used to answer this enquiry, as described in the {privacy}.',
      admin: { description: '{privacy} becomes the link to the privacy notice. Always required.' },
    },
    {
      name: 'linkLabel',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'privacy notice',
    },
    {
      name: 'page',
      type: 'relationship',
      relationTo: 'pages',
      required: true,
      admin: { description: 'The privacy notice.' },
    },
  ],
}
