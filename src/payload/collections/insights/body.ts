import type { Block } from 'payload'

import { ctaField } from '../../fields/cta'
import { mediaField, statRef } from '../../fields/stat-ref'

/**
 * An insight's body (M10, BLUEPRINT §8.3): blocks laid one after another in the article's
 * column. Figures come from Stats (CLAUDE.md content rule 2); every image has its alt text in
 * Media. Short database names keep the version tables' names within Postgres's limit.
 */
const image = (name = 'image') => ({ ...mediaField(name, { required: true }) })

export const InsightText: Block = {
  slug: 'insightText',
  dbName: 'in_text',
  interfaceName: 'InsightTextBlock',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [{ name: 'text', type: 'richText', localized: true, required: true }],
}

export const InsightImage: Block = {
  slug: 'insightImage',
  dbName: 'in_image',
  interfaceName: 'InsightImageBlock',
  labels: { singular: 'Image', plural: 'Images' },
  fields: [
    image(),
    {
      name: 'wide',
      type: 'checkbox',
      label: 'Full width',
      defaultValue: true,
      admin: { description: 'Off: the image keeps to the text’s column.' },
    },
  ],
}

export const InsightFigure: Block = {
  slug: 'insightFigure',
  dbName: 'in_figure',
  interfaceName: 'InsightFigureBlock',
  labels: { singular: 'Figure', plural: 'Figures' },
  fields: [
    image(),
    { name: 'caption', type: 'text', localized: true, required: true },
    { name: 'credit', type: 'text', localized: true },
  ],
}

export const InsightQuote: Block = {
  slug: 'insightQuote',
  dbName: 'in_quote',
  interfaceName: 'InsightQuoteBlock',
  labels: { singular: 'Quote', plural: 'Quotes' },
  fields: [
    { name: 'quote', type: 'textarea', localized: true, required: true },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', localized: true, admin: { width: '50%' } },
        { name: 'role', type: 'text', localized: true, admin: { width: '50%' } },
      ],
    },
  ],
}

export const InsightStat: Block = {
  slug: 'insightStat',
  dbName: 'in_stat',
  interfaceName: 'InsightStatBlock',
  labels: { singular: 'Figure from Stats', plural: 'Figures from Stats' },
  fields: [
    statRef('stat', { required: true }),
    {
      name: 'context',
      type: 'textarea',
      localized: true,
      admin: { description: 'A line under the figure. Its label from Stats shows above.' },
    },
  ],
}

export const InsightCta: Block = {
  slug: 'insightCta',
  dbName: 'in_cta',
  interfaceName: 'InsightCtaBlock',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [ctaField('cta', { required: true, defaultStyle: 'outline' })],
}

export const InsightGallery: Block = {
  slug: 'insightGallery',
  dbName: 'in_gallery',
  interfaceName: 'InsightGalleryBlock',
  labels: { singular: 'Gallery', plural: 'Galleries' },
  fields: [
    {
      name: 'images',
      type: 'array',
      minRows: 2,
      maxRows: 12,
      required: true,
      fields: [image(), { name: 'caption', type: 'text', localized: true }],
    },
  ],
}

export const INSIGHT_BODY_BLOCKS = [
  InsightText,
  InsightImage,
  InsightFigure,
  InsightQuote,
  InsightStat,
  InsightCta,
  InsightGallery,
]
