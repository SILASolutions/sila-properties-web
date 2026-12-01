import { fields as formFields, formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { searchPlugin } from '@payloadcms/plugin-search'
import { seoPlugin } from '@payloadcms/plugin-seo'
import type { GenerateDescription, GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import type { Access, Block, Field, Plugin } from 'payload'

import { plainText } from '@/lib/careers/plain-text'
import { getServerSideURL } from '@/lib/get-url'

import { canPublish, hasRole, isSuperAdmin } from './access/roles'
import { autoReplyField, ConsentField, routingField, turnstileField } from './forms/form-settings'
import { siteHooksPlugin } from './site-hooks-plugin'
import { googleSignInPlugins } from './auth/google'
import { storagePlugins } from './storage'
import { searchFields, SEARCHED, searchSync } from './search/sync'

/**
 * The SEO fields' "generate" buttons (M12): a document's own title, its lede as the description
 * (an insight's excerpt, a project's summary, a job's description as text) and its address for
 * the preview. The site's name is added to titles from Site Settings when pages render; the
 * company name is never written in code (CLAUDE.md design rule 7).
 */
type SeoDoc = {
  title?: string
  name?: string
  slug?: string
  excerpt?: string
  summary?: string
  description?: unknown
  breadcrumbs?: { url?: string | null }[] | null
}

const generateTitle: GenerateTitle<SeoDoc> = ({ doc }) => doc?.title ?? doc?.name ?? ''

const generateDescription: GenerateDescription<SeoDoc> = ({ doc, collectionConfig }) => {
  switch (collectionConfig?.slug) {
    case 'insights':
      return doc?.excerpt ?? ''
    case 'projects':
      return doc?.summary ?? ''
    case 'jobs':
      return plainText(doc?.description, 160)
    default:
      return ''
  }
}

/** Where each kind of document lives; a page lives at its breadcrumbs' path. */
const BASES: Record<string, string> = {
  insights: '/insights',
  projects: '/projects',
  jobs: '/careers',
}

const generateURL: GenerateURL<SeoDoc> = ({ doc, collectionConfig }) => {
  const url = getServerSideURL()
  const base = collectionConfig ? BASES[collectionConfig.slug] : undefined
  if (base) return doc?.slug ? `${url}${base}/${doc.slug}` : url
  const path = doc?.breadcrumbs?.at(-1)?.url ?? (doc?.slug ? `/${doc.slug}` : '')
  return doc?.slug && doc.slug !== 'home' ? `${url}${path}` : url
}

const publishers: Access = ({ req: { user } }) => canPublish(user)
const sales: Access = ({ req: { user } }) => hasRole(user, 'superAdmin', 'sales')
const superAdmins: Access = ({ req: { user } }) => isSuperAdmin(user)

/**
 * A form's own thank-you is optional: without one, the site's (UI Strings) greets the visitor by
 * name, as the reference does.
 */
const thanks = (field: Field): Field =>
  ({
    ...field,
    required: false,
    admin: {
      ...field.admin,
      description: 'Empty: the site’s thank-you from UI Strings, which greets the visitor by name.',
    },
  }) as Field

/**
 * The select's own placeholder isn't localized in the plugin; it is here, like the inputs', so
 * a language added later gets its own (M8, ADR-0017).
 */
const localizedPlaceholder = (block: Block): Block => ({
  ...block,
  fields: block.fields.map((field) =>
    field.type === 'row'
      ? {
          ...field,
          fields: field.fields.map((inner) =>
            'name' in inner && inner.name === 'placeholder' ? { ...inner, localized: true } : inner,
          ),
        }
      : field,
  ),
})

/** The reference's forms show a hint in each input, per language (select fields have one). */
const withPlaceholder = (block: Block): Block => ({
  ...block,
  fields: [...block.fields, { name: 'placeholder', type: 'text', localized: true }],
})

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages'],
    overrides: {
      admin: { group: 'System', useAsTitle: 'from' },
      access: { read: () => true, create: publishers, update: publishers, delete: publishers },
    },
  }),
  nestedDocsPlugin({
    collections: ['pages'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({ generateTitle, generateDescription, generateURL }),
  // Forms post to /api/forms/submit, which routes, replies and checks for bots (M8, ADR-0010).
  formBuilderPlugin({
    fields: {
      payment: false,
      text: withPlaceholder(formFields.text as Block),
      email: withPlaceholder(formFields.email as Block),
      number: withPlaceholder(formFields.number as Block),
      textarea: withPlaceholder(formFields.textarea as Block),
      select: localizedPlaceholder(formFields.select as Block),
      consent: ConsentField,
    },
    formOverrides: {
      admin: { group: 'Sales', defaultColumns: ['title', 'updatedAt'] },
      access: { read: () => true, create: sales, update: sales, delete: superAdmins },
      // Routing by division replaces the plugin's per-form emails, which can't route.
      fields: ({ defaultFields }) => [
        ...defaultFields
          .filter((field) => !('name' in field) || field.name !== 'emails')
          .map((field) =>
            'name' in field && field.name === 'confirmationMessage' ? thanks(field) : field,
          ),
        routingField,
        autoReplyField,
        turnstileField,
      ],
    },
    formSubmissionOverrides: {
      admin: { group: 'Sales', defaultColumns: ['form', 'createdAt'] },
      // Submissions arrive only through the forms API (M8), with spam checks; it writes them
      // with the local API, so the public REST create stays closed. Only sales reads them.
      access: { create: () => false, read: sales, update: sales, delete: superAdmins },
    },
  }),
  // More collections (Insights, Jobs, Projects) join the search index in M10.
  // Site search across pages, insights, jobs and projects, per language (M10, BLUEPRINT §8.5).
  searchPlugin({
    collections: [...SEARCHED],
    localize: true,
    beforeSync: searchSync,
    searchOverrides: {
      admin: { group: 'System' },
      access: { read: () => true, create: superAdmins, update: superAdmins, delete: superAdmins },
      fields: searchFields,
    },
  }),
  ...storagePlugins(),
  // "Sign in with Google" for the admin, when it's configured (ADR-0031).
  ...googleSignInPlugins(),
  // Last, so the audit and revalidate hooks reach every collection, the plugins' included.
  siteHooksPlugin(),
]
