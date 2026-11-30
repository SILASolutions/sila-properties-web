import type { Block, Field } from 'payload'

import { ctaField } from '@/payload/fields/cta'
import { mediaField, statRef } from '@/payload/fields/stat-ref'

import { PATTERN_OPTIONS } from '../HeroField/config'

type Theme = 'cotton' | 'ink' | 'navy'

/** Every panel's ground and, optionally, its width on the 1440 frame (the design sets each). */
const panelFields = (theme: Theme): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'theme',
        type: 'select',
        defaultValue: theme,
        options: [
          { label: 'Cotton', value: 'cotton' },
          { label: 'Ink', value: 'ink' },
          { label: 'Navy', value: 'navy' },
        ],
        admin: { width: '50%' },
      },
      {
        name: 'width',
        type: 'number',
        min: 400,
        max: 3000,
        admin: { width: '50%', description: 'Frame px on desktop. Empty: the design’s width.' },
      },
    ],
  },
]

const label: Field = { name: 'label', type: 'text', localized: true }
const title = (description = 'In capitals. A line break starts a new line.'): Field => ({
  name: 'title',
  type: 'textarea',
  localized: true,
  required: true,
  admin: { description },
})
const body: Field = { name: 'body', type: 'textarea', localized: true }

/** Panel 1: the pattern, a statement with buttons and the big title. */
const StoryIntro: Block = {
  slug: 'storyIntro',
  dbName: 'st_intro',
  labels: { singular: 'Intro panel', plural: 'Intro panels' },
  fields: [
    { name: 'pattern', type: 'select', defaultValue: '0', options: PATTERN_OPTIONS },
    { name: 'statement', type: 'textarea', localized: true },
    {
      name: 'ctas',
      type: 'array',
      maxRows: 2,
      fields: [ctaField('cta', { defaultStyle: 'light' })],
    },
    title(),
    ...panelFields('ink'),
  ],
}

/** Panel 2: a tile mosaic and an inset photo. */
const StoryImages: Block = {
  slug: 'storyImages',
  dbName: 'st_images',
  labels: { singular: 'Image panel', plural: 'Image panels' },
  fields: [
    mediaField('mosaic'),
    { name: 'columns', type: 'number', min: 6, max: 48, defaultValue: 18 },
    mediaField('inset'),
    {
      ...mediaField('insetMobile', { required: false }),
      admin: { description: 'Optional crop for phones.' },
    },
    ...panelFields('navy'),
  ],
}

/** Panel 3: a statement with a link. */
const StoryStatement: Block = {
  slug: 'storyStatement',
  dbName: 'st_statement',
  labels: { singular: 'Statement panel', plural: 'Statement panels' },
  fields: [
    label,
    title(),
    body,
    ctaField('cta', { required: false, defaultStyle: 'arrow' }),
    ...panelFields('cotton'),
  ],
}

/** Panel 4: the footprint figures, from Stats. */
const StoryFootprint: Block = {
  slug: 'storyFootprint',
  dbName: 'st_footprint',
  labels: { singular: 'Figures panel', plural: 'Figures panels' },
  fields: [
    label,
    title(),
    body,
    {
      name: 'figures',
      type: 'array',
      dbName: 'st_fp_figs',
      maxRows: 8,
      fields: [
        statRef('stat'),
        {
          name: 'label',
          type: 'text',
          localized: true,
          admin: { description: 'Empty: the figure’s own label.' },
        },
      ],
    },
    ...panelFields('cotton'),
  ],
}

/** Panel 5: a card per division, from Divisions. */
const StoryDivisions: Block = {
  slug: 'storyDivisions',
  dbName: 'st_divisions',
  labels: { singular: 'Divisions panel', plural: 'Divisions panels' },
  fields: [label, title(), body, ...panelFields('cotton')],
}

const listSource = (collection: string): Field[] => [
  {
    name: 'source',
    type: 'select',
    defaultValue: collection,
    options: [
      { label: `From ${collection[0]!.toUpperCase()}${collection.slice(1)}`, value: collection },
      { label: 'Typed here', value: 'manual' },
    ],
  },
  {
    name: 'items',
    type: 'array',
    admin: { condition: (_, siblingData) => siblingData?.source === 'manual' },
    fields: [{ name: 'text', type: 'text', localized: true, required: true }],
  },
]

/** Panel 6: the sectors, numbered. */
const StorySectors: Block = {
  slug: 'storySectors',
  dbName: 'st_sectors',
  labels: { singular: 'Sectors panel', plural: 'Sectors panels' },
  fields: [
    label,
    title(),
    ...listSource('sectors'),
    ctaField('cta', { required: false, defaultStyle: 'arrow' }),
    ...panelFields('navy'),
  ],
}

/** Panel 7: client names (Clients shown on home, or typed). */
const StoryClients: Block = {
  slug: 'storyClients',
  dbName: 'st_clients',
  labels: { singular: 'Clients panel', plural: 'Clients panels' },
  fields: [label, title(), ...listSource('clients'), ...panelFields('cotton')],
}

/**
 * Panel 8: get in touch, with the quick enquiry form (M8), the footer's social and legal links
 * and the wordmark.
 */
const StoryContact: Block = {
  slug: 'storyContact',
  dbName: 'st_contact',
  labels: { singular: 'Contact panel', plural: 'Contact panels' },
  fields: [
    label,
    title(),
    body,
    ctaField('cta', { required: false, defaultStyle: 'light' }),
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      admin: { description: 'The quick enquiry form beside the title, on desktop.' },
    },
    {
      name: 'buttonLabel',
      type: 'text',
      localized: true,
      admin: { description: 'The form’s send button. Empty: the form’s own label.' },
    },
    ...panelFields('ink'),
  ],
}

export const STORY_PANELS: Block[] = [
  StoryIntro,
  StoryImages,
  StoryStatement,
  StoryFootprint,
  StoryDivisions,
  StorySectors,
  StoryClients,
  StoryContact,
]
