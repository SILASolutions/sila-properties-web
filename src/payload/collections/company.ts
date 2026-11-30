import type { CollectionConfig } from 'payload'

import { contentAccess, signedInField } from '../access/roles'
import { docSlugField } from '../fields/slug'
import { withReview } from './with-review'

/**
 * The company's own data, edited once and shown wherever it's referenced: divisions, figures,
 * people, milestones, sectors and clients (BLUEPRINT §6.2). Each has drafts and the review
 * workflow, so an editor's change only goes live when a publisher publishes it.
 */
const COMPANY = 'Company'

export const Divisions: CollectionConfig = withReview({
  slug: 'divisions',
  labels: { singular: 'Division', plural: 'Divisions' },
  access: contentAccess(),
  admin: {
    group: COMPANY,
    useAsTitle: 'name',
    defaultColumns: ['name', 'shortName', 'order', '_status'],
  },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'shortName', type: 'text', required: true, localized: true },
    {
      name: 'mark',
      type: 'select',
      required: true,
      options: [
        { label: 'SILA FM', value: 'ifm' },
        { label: 'SILA Advisory', value: 'adv' },
        { label: 'SILA MHE', value: 'mhe' },
        { label: 'SILA Tech', value: 'tech' },
        { label: 'FFS Food Services', value: 'ffs' },
      ],
      admin: { description: 'The division’s logo, from the SILA Solutions brand.' },
    },
    {
      name: 'markLabel',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: 'The logo’s name, read out to people who can’t see it, e.g. "SILA FM".',
      },
    },
    { name: 'cardLine', type: 'textarea', required: true, localized: true },
    { name: 'cardLinkLabel', type: 'text', required: true, localized: true },
    { name: 'rowLine', type: 'textarea', localized: true },
    { name: 'rowLinkLabel', type: 'text', localized: true },
    {
      name: 'moreLines',
      type: 'array',
      fields: [{ name: 'text', type: 'textarea', required: true, localized: true }],
    },
    { name: 'cardImage', type: 'upload', relationTo: 'media' },
    { name: 'cardImageMobile', type: 'upload', relationTo: 'media' },
    { name: 'rowImage', type: 'upload', relationTo: 'media' },
    // The reference shows another photo in a row on phones (its rowM): facilities only, so far.
    { name: 'rowImageMobile', type: 'upload', relationTo: 'media' },
    {
      name: 'pattern',
      type: 'select',
      defaultValue: '0',
      options: ['0', '1', '2', '3'],
      admin: { description: 'The halftone pattern for this division (0–3).' },
    },
    {
      name: 'enquiry',
      type: 'group',
      admin: { description: 'Where this division’s enquiries go.' },
      fields: [
        {
          name: 'emails',
          type: 'array',
          fields: [{ name: 'email', type: 'email', required: true }],
        },
        { name: 'slackChannel', type: 'text' },
      ],
    },
    { name: 'page', type: 'relationship', relationTo: 'pages' },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    docSlugField('shortName'),
  ],
})

export const Stats: CollectionConfig = withReview({
  slug: 'stats',
  labels: { singular: 'Figure', plural: 'Figures' },
  access: contentAccess(),
  admin: {
    group: COMPANY,
    useAsTitle: 'label',
    defaultColumns: ['key', 'value', 'label', 'group', '_status'],
    description: 'Every figure on the site, defined once. Copy can include one with {{stat:key}}.',
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Used in copy as {{stat:key}}. Lowercase letters, digits and dashes.' },
      validate: (value: string | null | undefined) =>
        (!!value && /^[a-z0-9][a-z0-9-]*$/.test(value)) ||
        'Use lowercase letters, digits and dashes.',
    },
    {
      name: 'value',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'As shown, e.g. "450M+".' },
    },
    { name: 'label', type: 'text', required: true, localized: true },
    {
      name: 'group',
      type: 'select',
      options: ['Scale', 'People', 'Trust', 'Expertise', 'Other'],
      defaultValue: 'Other',
    },
    {
      name: 'countable',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Counts up from zero when it comes into view.' },
    },
    {
      name: 'sourceNote',
      type: 'textarea',
      access: { read: signedInField },
      admin: { description: 'Where the figure comes from (internal).' },
    },
    { name: 'lastVerified', type: 'date', access: { read: signedInField } },
  ],
})

export const People: CollectionConfig = withReview({
  slug: 'people',
  labels: { singular: 'Person', plural: 'People' },
  access: contentAccess(),
  admin: {
    group: COMPANY,
    useAsTitle: 'name',
    defaultColumns: ['name', 'title', 'group', 'order'],
  },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'group',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. Leadership, Facility Management.' },
    },
    { name: 'division', type: 'relationship', relationTo: 'divisions' },
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Leave empty to show the "portrait to come" placeholder.' },
    },
    { name: 'bio', type: 'textarea', localized: true },
    { name: 'linkedin', type: 'text', label: 'LinkedIn URL' },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
})

export const Milestones: CollectionConfig = withReview({
  slug: 'milestones',
  labels: { singular: 'Milestone', plural: 'Milestones' },
  access: contentAccess(),
  admin: { group: COMPANY, useAsTitle: 'year', defaultColumns: ['year', 'text', 'order'] },
  defaultSort: 'order',
  fields: [
    {
      name: 'year',
      type: 'text',
      required: true,
      admin: { description: 'Years stay plain text.' },
    },
    { name: 'text', type: 'textarea', required: true, localized: true },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
})

export const Sectors: CollectionConfig = withReview({
  slug: 'sectors',
  labels: { singular: 'Sector', plural: 'Sectors' },
  access: contentAccess(),
  admin: { group: COMPANY, useAsTitle: 'name', defaultColumns: ['name', 'order'] },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    // The project directory's address names a sector by it (/projects?sector=…; M11).
    docSlugField('name'),
  ],
})

export const Clients: CollectionConfig = withReview({
  slug: 'clients',
  labels: { singular: 'Client', plural: 'Clients' },
  access: contentAccess(),
  admin: {
    group: COMPANY,
    useAsTitle: 'name',
    defaultColumns: ['name', 'sector', 'showOnHome', 'order'],
  },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'sector', type: 'relationship', relationTo: 'sectors' },
    { name: 'showOnHome', type: 'checkbox', defaultValue: false },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
})
