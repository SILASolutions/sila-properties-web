import type { CollectionConfig } from 'payload'

import { roleAccess } from '../../access/roles'
import { notesField, stampNotes, utmField } from '../../fields/crm'
import { exportLeadsCsv } from './export-csv'
import { leadFromAnswers } from './from-answers'
import { emitLeadEvents, setSource } from './hooks'
import { switchedOff } from '../../switched-off'

/**
 * The enquiry inbox (BLUEPRINT §8.1). Leads arrive from the site's forms through
 * /api/forms/submit; sales works them here: status, assignee, notes, filters and a CSV export.
 * Editors never see them.
 */
const readOnly = { readOnly: true }

export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost', 'spam'] as const

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Lead', plural: 'Leads' },
  access: roleAccess('sales'),
  admin: {
    group: 'Sales',
    useAsTitle: 'name',
    defaultColumns: ['name', 'company', 'division', 'source', 'status', 'assignee', 'createdAt'],
    listSearchableFields: ['name', 'email', 'company'],
    description: 'Enquiries from the site’s forms. Only sales and super admins see them.',
    components: {
      beforeListTable: ['/payload/admin-components/LeadsToolbar#LeadsToolbar'],
    },
  },
  defaultSort: '-createdAt',
  endpoints: [{ path: '/export.csv', method: 'get', handler: exportLeadsCsv }],
  hooks: {
    beforeChange: [stampNotes, setSource, leadFromAnswers],
    afterChange: [emitLeadEvents],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'company', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', required: true, admin: { width: '50%' } },
        { name: 'phone', type: 'text', admin: { width: '50%' } },
      ],
    },
    // What the enquiry form asks for a project (BLUEPRINT 6.2; ADR-0004).
    {
      type: 'row',
      fields: [
        {
          name: 'project',
          type: 'relationship',
          relationTo: 'projects',
          admin: { width: '40%', description: 'The project the enquiry is about.' },
        },
        {
          name: 'profile',
          type: 'text',
          label: 'I am a',
          admin: { width: '30%', description: 'e.g. home buyer, investor.' },
        },
        {
          name: 'visitDate',
          type: 'date',
          label: 'Preferred visit date',
          admin: { width: '30%', date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'timeline',
      type: 'ui',
      admin: {
        components: { Field: '/payload/admin-components/LeadTimeline#LeadTimeline' },
      },
    },
    notesField,
    {
      type: 'collapsible',
      label: 'Where it came from',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'sourceForm',
              type: 'relationship',
              relationTo: 'forms',
              admin: { ...readOnly, width: '50%' },
            },
            {
              name: 'download',
              type: 'relationship',
              relationTo: 'downloads',
              admin: { ...readOnly, width: '50%', description: 'For a gated download.' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'pageUrl',
              type: 'text',
              label: 'Sent from',
              admin: { ...readOnly, width: '50%' },
            },
            {
              name: 'landingPage',
              type: 'text',
              label: 'First landing',
              admin: { ...readOnly, width: '50%' },
            },
          ],
        },
        { name: 'referrer', type: 'text', admin: readOnly },
        utmField,
        {
          name: 'answers',
          type: 'json',
          admin: { ...readOnly, description: 'Everything the form sent.' },
        },
        {
          name: 'consent',
          type: 'group',
          admin: { description: 'When the visitor agreed to the privacy notice, and from where.' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'given', type: 'checkbox', admin: { ...readOnly, width: '20%' } },
                { name: 'at', type: 'date', admin: { ...readOnly, width: '40%' } },
                { name: 'ip', type: 'text', admin: { ...readOnly, width: '40%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      index: true,
      options: LEAD_STATUSES.map((value) => ({
        label: value[0]!.toUpperCase() + value.slice(1),
        value,
      })),
      admin: { position: 'sidebar' },
    },
    { name: 'assignee', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    {
      name: 'division',
      type: 'relationship',
      relationTo: 'divisions',
      index: true,
      admin: { position: 'sidebar', hidden: switchedOff('divisions') },
    },
    {
      name: 'source',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'The UTM source, else the referring site, else “direct”.',
      },
    },
    {
      name: 'locale',
      type: 'select',
      label: 'Language',
      options: [{ label: 'English', value: 'en' }],
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
