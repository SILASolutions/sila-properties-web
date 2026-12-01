import type { CollectionConfig } from 'payload'

import { generatePreviewPath } from '@/lib/preview/generate-preview-path'

import { contentAccess } from '../access/roles'
import { metaGroup } from '../fields/seo'
import { docSlugField } from '../fields/slug'
import { populatePublishedAt } from '../hooks/populate-published-at'
import { INSIGHT_BODY_BLOCKS } from './insights/body'
import { withReview } from './with-review'

/**
 * Projects, insights and downloads (BLUEPRINT §6.2). Their full pages and listings arrive in
 * M10 and M11; the schema is here so blocks and relationships can use them now.
 */
const CONTENT = 'Content'

export const Projects: CollectionConfig = withReview({
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  access: contentAccess({ divisionField: 'divisions' }),
  admin: {
    group: CONTENT,
    useAsTitle: 'name',
    defaultColumns: ['name', 'client', 'city', 'featured', '_status'],
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'client', type: 'relationship', relationTo: 'clients' },
    { name: 'sector', type: 'relationship', relationTo: 'sectors' },
    { name: 'city', type: 'text', localized: true },
    { name: 'state', type: 'text', localized: true },
    {
      name: 'geo',
      type: 'group',
      admin: { description: 'Where the project sits on the projects map.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'lat', type: 'number', min: -90, max: 90, admin: { width: '50%' } },
            { name: 'lng', type: 'number', min: -180, max: 180, admin: { width: '50%' } },
          ],
        },
      ],
    },
    { name: 'divisions', type: 'relationship', relationTo: 'divisions', hasMany: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'summary', type: 'textarea', localized: true },
    { name: 'caseStudy', type: 'relationship', relationTo: 'insights' },
    metaGroup(),
    docSlugField('name'),
  ],
})

export const Insights: CollectionConfig = withReview(
  {
    slug: 'insights',
    labels: { singular: 'Insight', plural: 'Insights' },
    access: contentAccess({ divisionField: 'divisions' }),
    admin: {
      group: CONTENT,
      useAsTitle: 'title',
      defaultColumns: ['title', 'type', 'publishedAt', '_status'],
      livePreview: {
        url: ({ data, req }) => generatePreviewPath({ doc: data, collection: 'insights', req }),
      },
    },
    fields: [
      { name: 'title', type: 'text', required: true, localized: true },
      {
        name: 'type',
        type: 'select',
        required: true,
        defaultValue: 'article',
        options: [
          { label: 'Article', value: 'article' },
          { label: 'Case study', value: 'case-study' },
          { label: 'Press', value: 'press' },
          { label: 'Report', value: 'report' },
        ],
      },
      {
        name: 'excerpt',
        type: 'textarea',
        localized: true,
        admin: { description: 'The lede: on cards, under the title and in search results.' },
      },
      { name: 'cover', type: 'upload', relationTo: 'media' },
      {
        name: 'body',
        type: 'blocks',
        blocks: INSIGHT_BODY_BLOCKS,
        admin: {
          description:
            'Text, images, figures, quotes, figures from Stats, calls to action and galleries.',
        },
      },
      { name: 'authors', type: 'relationship', relationTo: 'people', hasMany: true },
      { name: 'divisions', type: 'relationship', relationTo: 'divisions', hasMany: true },
      { name: 'sectors', type: 'relationship', relationTo: 'sectors', hasMany: true },
      { name: 'projects', type: 'relationship', relationTo: 'projects', hasMany: true },
      { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
      {
        name: 'featured',
        type: 'checkbox',
        defaultValue: false,
        admin: { position: 'sidebar', description: 'Shown first, and larger, on /insights.' },
      },
      metaGroup(),
      docSlugField('title'),
    ],
    hooks: { beforeChange: [populatePublishedAt] },
  },
  { schedule: true },
)

export const Downloads: CollectionConfig = withReview({
  slug: 'downloads',
  labels: { singular: 'Download', plural: 'Downloads' },
  access: contentAccess({ divisionField: 'division' }),
  admin: {
    group: CONTENT,
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'gated', '_status'],
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'download-files',
      required: true,
      admin: {
        description:
          'Released for a few minutes at a time: straight away, or once the form is sent.',
      },
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'brochure',
      options: [
        { label: 'Brochure', value: 'brochure' },
        { label: 'Report', value: 'report' },
        { label: 'Credential', value: 'credential' },
      ],
    },
    {
      name: 'gated',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Ask for the visitor’s details before the download.' },
    },
    {
      name: 'gateForm',
      type: 'relationship',
      relationTo: 'forms',
      admin: {
        condition: (data) => Boolean(data?.gated),
        description:
          'The form visitors fill in before they get the file. Each one becomes a lead, so sales sees who downloaded what.',
      },
    },
    { name: 'division', type: 'relationship', relationTo: 'divisions' },
  ],
})
