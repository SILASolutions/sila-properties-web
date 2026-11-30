import type { CollectionConfig } from 'payload'

import { isSuperAdmin, nobody, openJobsOrHr, roleAccess, superAdminOnly } from '../access/roles'
import { notesField, stampNotes, utmField } from '../fields/crm'
import { metaGroup } from '../fields/seo'
import { docSlugField } from '../fields/slug'
import { AUDIT_LOGS } from '../hooks/audit'
import { emitApplicationCreated, emitJobClosed } from '../hooks/careers'

/**
 * Jobs and applications (HR), the audit log and webhooks (BLUEPRINT §6.2, §13); leads live in
 * ./Leads. The public forms that create applications and leads write through their own API
 * routes (M8, M9), never through these collections' public access.
 */
const CAREERS = 'Careers'
const SYSTEM = 'System'

export const Jobs: CollectionConfig = {
  slug: 'jobs',
  labels: { singular: 'Job', plural: 'Jobs' },
  access: {
    ...roleAccess('hr'),
    // Open jobs not past their closing date are public; HR sees every job.
    read: openJobsOrHr,
  },
  admin: {
    group: CAREERS,
    useAsTitle: 'title',
    defaultColumns: ['title', 'team', 'city', 'status', 'closingDate'],
    description: 'Open jobs show on /careers until their closing date; an hourly task closes them.',
  },
  hooks: { afterChange: [emitJobClosed] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'team',
      type: 'text',
      localized: true,
      admin: { description: 'The team the role sits in, as the list of open roles shows it.' },
    },
    // The engine's division: SILA Properties has none (ADR-0004), so it stays out of the admin.
    { name: 'division', type: 'relationship', relationTo: 'divisions', admin: { hidden: true } },
    { name: 'city', type: 'text', localized: true },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'full-time',
      options: [
        { label: 'Full time', value: 'full-time' },
        { label: 'Contract', value: 'contract' },
        { label: 'Internship', value: 'internship' },
      ],
    },
    { name: 'experience', type: 'text', localized: true },
    { name: 'description', type: 'richText', localized: true },
    { name: 'openings', type: 'number', min: 1, defaultValue: 1 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Open', value: 'open' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'closingDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
        description: 'Open through the end of this day (India time). Empty: open until closed.',
      },
    },
    metaGroup(),
    docSlugField('title'),
  ],
}

const applicationStatuses = [
  { label: 'New', value: 'new' },
  { label: 'Screening', value: 'screening' },
  { label: 'Interview', value: 'interview' },
  { label: 'Offer', value: 'offer' },
  { label: 'Hired', value: 'hired' },
  { label: 'Rejected', value: 'rejected' },
]

export const Applications: CollectionConfig = {
  slug: 'applications',
  labels: { singular: 'Application', plural: 'Applications' },
  access: roleAccess('hr'),
  hooks: { beforeChange: [stampNotes], afterChange: [emitApplicationCreated] },
  defaultSort: '-createdAt',
  admin: {
    group: CAREERS,
    useAsTitle: 'name',
    defaultColumns: ['name', 'job', 'status', 'assignee', 'createdAt'],
    listSearchableFields: ['name', 'email', 'city'],
    description:
      'Applications from /careers. Only HR and super admins see them; CVs open only for them.',
    components: {
      beforeListTable: ['/payload/admin-components/HiringPipeline#HiringPipeline'],
    },
  },
  fields: [
    { name: 'job', type: 'relationship', relationTo: 'jobs' },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'city', type: 'text' },
    { name: 'currentRole', type: 'text' },
    {
      name: 'cv',
      type: 'upload',
      relationTo: 'private-files',
      admin: { description: 'Opens only for HR and super admins (an access-checked link).' },
    },
    { name: 'coverNote', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'consent',
          type: 'checkbox',
          required: true,
          admin: { readOnly: true, width: '20%' },
        },
        { name: 'consentAt', type: 'date', admin: { readOnly: true, width: '40%' } },
        {
          name: 'consentIp',
          type: 'text',
          label: 'Consent IP',
          admin: { readOnly: true, width: '40%' },
        },
      ],
    },
    {
      name: 'locale',
      type: 'select',
      label: 'Language',
      options: [{ label: 'English', value: 'en' }],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: applicationStatuses,
      admin: { position: 'sidebar' },
    },
    { name: 'assignee', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    notesField,
    utmField,
  ],
}

/** Read-only for super admins; written only by the audit hook (BLUEPRINT §7). */
export const AuditLogs: CollectionConfig = {
  slug: AUDIT_LOGS,
  labels: { singular: 'Audit log entry', plural: 'Audit log' },
  access: {
    read: superAdminOnly,
    create: nobody,
    update: nobody,
    delete: nobody,
  },
  admin: {
    group: SYSTEM,
    useAsTitle: 'summary',
    defaultColumns: ['createdAt', 'action', 'entity', 'docId', 'user'],
    description: 'Every change, publish, delete, login and logout. Kept for two years.',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'action',
      type: 'select',
      required: true,
      options: ['create', 'update', 'publish', 'delete', 'login', 'logout', 'export'],
    },
    {
      name: 'entity',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Collection or global.' },
    },
    { name: 'docId', type: 'text', index: true },
    {
      name: 'summary',
      type: 'text',
      admin: { description: 'Which fields changed; never their values.' },
    },
    { name: 'user', type: 'relationship', relationTo: 'users' },
    { name: 'ip', type: 'text' },
  ],
}

export const Webhooks: CollectionConfig = {
  slug: 'webhooks',
  labels: { singular: 'Webhook', plural: 'Webhooks' },
  access: {
    read: superAdminOnly,
    create: superAdminOnly,
    update: superAdminOnly,
    delete: superAdminOnly,
  },
  admin: {
    group: SYSTEM,
    useAsTitle: 'url',
    defaultColumns: ['url', 'events', 'active'],
    description: 'Site events posted to other systems, signed with each webhook’s secret.',
  },
  fields: [
    { name: 'url', type: 'text', required: true, label: 'URL' },
    {
      name: 'events',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        'content.published',
        'lead.created',
        'lead.updated',
        'application.created',
        'job.closed',
      ],
    },
    {
      name: 'secret',
      type: 'text',
      required: true,
      access: { read: ({ req: { user } }) => isSuperAdmin(user) },
      admin: { description: 'Receivers check the x-sila-signature header (HMAC SHA-256) with it.' },
    },
    { name: 'active', type: 'checkbox', defaultValue: true },
  ],
}
