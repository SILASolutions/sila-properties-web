import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import type { Field, GroupField } from 'payload'

/**
 * A document's search and sharing fields (M12, BLUEPRINT §10): its title, description and share
 * image in each language, generated from the document where it's left empty (the SEO plugin's
 * buttons, src/payload/plugins.ts), a switch that keeps it out of search engines, and a check
 * that says what's missing.
 */
export const seoFields = (): Field[] => [
  OverviewField({
    titlePath: 'meta.title',
    descriptionPath: 'meta.description',
    imagePath: 'meta.image',
  }),
  MetaTitleField({ hasGenerateFn: true, overrides: { localized: true } }),
  MetaImageField({ relationTo: 'media' }),
  MetaDescriptionField({ hasGenerateFn: true, overrides: { localized: true } }),
  PreviewField({
    hasGenerateFn: true,
    titlePath: 'meta.title',
    descriptionPath: 'meta.description',
  }),
  {
    name: 'noindex',
    type: 'checkbox',
    label: 'Keep out of search engines',
    defaultValue: false,
    admin: {
      description: 'The page still works and can be shared; search engines are asked to leave it.',
    },
  },
  {
    name: 'seoCheck',
    type: 'ui',
    admin: { components: { Field: '/payload/admin-components/SeoCheck#SeoCheck' } },
  },
]

/** The same, as a group, for documents without the pages' tabs (insights, projects, jobs). */
export const metaGroup = (): GroupField => ({
  name: 'meta',
  type: 'group',
  label: 'SEO',
  admin: {
    description: 'How it appears in search results and when shared. Empty: made from the page.',
  },
  fields: seoFields(),
})
