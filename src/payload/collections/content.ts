import type { CollectionConfig } from 'payload'

import { generatePreviewPath } from '@/lib/preview/generate-preview-path'

import { contentAccess } from '../access/roles'
import { metaGroup } from '../fields/seo'
import { docSlugField } from '../fields/slug'
import { populatePublishedAt } from '../hooks/populate-published-at'
import { INSIGHT_BODY_BLOCKS } from './insights/body'
import { withReview } from './with-review'

/**
 * Projects, insights and downloads (BLUEPRINT §6.2). A project holds everything its card and its
 * page show in the SILA Properties design (docs/DESIGN_INVENTORY.md, "Portfolio" and "Project
 * pages"; ADR-0004): the card, the hero, the RERA line, at a glance, the overview, the gallery and
 * the disclaimer. The next project is the one after it in `order`.
 */
const CONTENT = 'Content'

/** The Portfolio's tabs. Their public names are UI Strings (Project pages and portfolio). */
export const PROJECT_CATEGORIES = [
  { label: 'City Residences', value: 'city-residences' },
  { label: 'Second Homes', value: 'second-homes' },
  { label: 'Grade A Workplaces', value: 'workplaces' },
] as const

/**
 * The at-a-glance icons the design draws: thin outline icons in Fired Clay (Material Symbols
 * Sharp, unfilled; an exception the owner approved, ADR-0002).
 */
export const GLANCE_ICONS = [
  { label: 'Building (storeys, floors)', value: 'building' },
  { label: 'Home (homes, units, villas)', value: 'home' },
  { label: 'Bed (BHK)', value: 'bed' },
  { label: 'Calendar (completion)', value: 'calendar' },
  { label: 'Tick (delivered, certificate received)', value: 'check' },
  { label: 'Bars (phases)', value: 'phase' },
  { label: 'Plan (acres, plots)', value: 'area' },
  { label: 'Layers (floor plates)', value: 'layers' },
  { label: 'Height (floor to floor)', value: 'height' },
  { label: 'Leaf (certification)', value: 'leaf' },
  { label: 'Pin (location, connectivity)', value: 'location' },
  { label: 'Architect', value: 'architect' },
] as const

export const Projects: CollectionConfig = withReview({
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  access: contentAccess(),
  admin: {
    group: CONTENT,
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'city', 'order', '_status'],
  },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Card and hero',
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              localized: true,
              admin: {
                description:
                  'As on the card, e.g. "30 Little Gibbs"; the hero sets it in capitals.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'category',
                  type: 'select',
                  required: true,
                  options: [...PROJECT_CATEGORIES],
                  admin: {
                    width: '50%',
                    description: 'Its Portfolio tab and the start of its kicker.',
                  },
                },
                {
                  name: 'kickerNote',
                  type: 'text',
                  localized: true,
                  admin: {
                    width: '50%',
                    description: 'After the category in the kicker, e.g. "Saral" or "In planning".',
                  },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'text',
              required: true,
              localized: true,
              admin: { description: 'One line on its card, and when it is the next project.' },
            },
            {
              name: 'subtitle',
              type: 'text',
              localized: true,
              admin: { description: 'The line under the name in the hero, in capitals.' },
            },
            {
              name: 'lead',
              type: 'text',
              localized: true,
              admin: { description: 'The short line under the subtitle in the hero.' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'heroImage',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    width: '50%',
                    description: 'Without one, the hero is Burgundy with the checker pattern.',
                  },
                },
                {
                  name: 'cardImage',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    width: '50%',
                    description:
                      'For its card and as the next project. Empty: the hero photo, or "Render to follow".',
                  },
                },
              ],
            },
            {
              name: 'heroCaption',
              type: 'text',
              localized: true,
              admin: {
                description: 'Under the RERA line, e.g. "Artist’s impression" or "The site today".',
              },
            },
            {
              name: 'brochure',
              type: 'relationship',
              relationTo: 'downloads',
              admin: { description: 'Download brochure. Leave empty to hide the button.' },
            },
          ],
        },
        {
          label: 'RERA',
          fields: [
            {
              name: 'rera',
              type: 'group',
              admin: {
                description:
                  'The registration the law asks every project page to show. Numbers come from the owner.',
              },
              fields: [
                {
                  name: 'authority',
                  type: 'text',
                  defaultValue: 'MahaRERA',
                  admin: { description: 'The state authority, e.g. MahaRERA.' },
                },
                {
                  name: 'registrations',
                  type: 'array',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'number', type: 'text', required: true, admin: { width: '50%' } },
                        {
                          name: 'label',
                          type: 'text',
                          localized: true,
                          admin: {
                            width: '50%',
                            description: 'e.g. "Phase 3", when there are several.',
                          },
                        },
                      ],
                    },
                  ],
                },
                { name: 'website', type: 'text', defaultValue: 'maharera.maharashtra.gov.in' },
                { name: 'qr', type: 'upload', relationTo: 'media', label: 'QR code' },
              ],
            },
          ],
        },
        {
          label: 'At a glance',
          fields: [
            {
              name: 'glance',
              type: 'array',
              maxRows: 5,
              admin: { description: 'Four or five facts, each with its icon.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'icon',
                      type: 'select',
                      required: true,
                      options: [...GLANCE_ICONS],
                      admin: { width: '30%' },
                    },
                    {
                      name: 'text',
                      type: 'text',
                      required: true,
                      localized: true,
                      admin: { width: '70%', description: 'A figure can be {{stat:key}}.' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Overview',
          fields: [
            {
              name: 'overview',
              type: 'group',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  localized: true,
                  admin: { description: 'In capitals; *one word* in Regular for emphasis.' },
                },
                { name: 'body', type: 'textarea', localized: true },
              ],
            },
          ],
        },
        {
          label: 'Gallery',
          fields: [
            {
              name: 'gallery',
              type: 'array',
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                { name: 'caption', type: 'text', localized: true },
              ],
            },
            {
              name: 'galleryNote',
              type: 'text',
              localized: true,
              admin: { description: 'After the count, e.g. "artist’s impressions".' },
            },
          ],
        },
        {
          label: 'Disclaimer',
          fields: [
            {
              name: 'disclaimer',
              type: 'textarea',
              localized: true,
              admin: { description: 'Leave empty to use the one in Site Settings.' },
            },
          ],
        },
      ],
    },
    {
      name: 'city',
      type: 'text',
      localized: true,
      admin: { position: 'sidebar', description: 'For search engines and the address.' },
    },
    { name: 'state', type: 'text', localized: true, admin: { position: 'sidebar' } },
    {
      name: 'geo',
      type: 'group',
      admin: {
        position: 'sidebar',
        description: 'Its place on a map (the engine’s projects map).',
      },
      fields: [
        { name: 'lat', type: 'number', min: -90, max: 90 },
        { name: 'lng', type: 'number', min: -180, max: 180 },
      ],
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Its place in the Portfolio; the next project follows it.',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Shown among the home page’s featured projects.' },
    },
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
