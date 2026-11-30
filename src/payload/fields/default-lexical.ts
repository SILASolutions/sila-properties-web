import {
  BoldFeature,
  ItalicFeature,
  LinkFeature,
  type LinkFields,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { TextFieldSingleValidation } from 'payload'

/**
 * The rich-text editor (BLUEPRINT §6.1): bold, italic, links and lists, nothing that could break
 * the design. Figures go in as stat tokens, `{{stat:key}}`, typed in the text; the site swaps in
 * the live value from Stats (src/lib/stat-tokens.ts).
 */
export const defaultLexical = lexicalEditor({
  features: [
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    LinkFeature({
      enabledCollections: ['pages', 'insights', 'projects', 'jobs'],
      fields: ({ defaultFields }) => [
        ...defaultFields.filter((field) => !('name' in field && field.name === 'url')),
        {
          name: 'url',
          type: 'text',
          admin: {
            condition: (_data, siblingData) => siblingData?.linkType !== 'internal',
          },
          label: ({ t }) => t('fields:enterURL'),
          required: true,
          validate: ((value, options) => {
            // Internal links point at a document, so they have no URL to validate.
            if ((options?.siblingData as LinkFields)?.linkType === 'internal') return true
            return value ? true : 'URL is required'
          }) as TextFieldSingleValidation,
        },
      ],
    }),
  ],
})
