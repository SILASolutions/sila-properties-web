import { type CheckboxField, type Field, type FieldHook, slugField, type TextField } from 'payload'

import { defaultLocale } from '@/i18n/config'
import { slugify } from '@/lib/slugify'

/**
 * A slug per language (M7, BLUEPRINT §9; English is the only language today, ADR-0017). English
 * is required and, as Payload does, generated from the title until an editor takes it over. In
 * another language a slug is optional: left empty, it takes the English slug, so the page keeps
 * its nested breadcrumbs whole; an editor may give it one of its own. Slugs are generated from
 * English titles only.
 */
const englishWhenEmpty: FieldHook = async ({ value, req, originalDoc, collection }) => {
  if (value || !req.locale || req.locale === defaultLocale || req.locale === 'all') return value
  const id = (originalDoc as { id?: number | string } | undefined)?.id
  if (id === undefined || !collection) return value
  // Its own request, never `req`: the local API sets the locale on the request it's given, and
  // the save in progress (in another language) would then write to English.
  const english = await req.payload
    .findByID({
      collection: collection.slug,
      id,
      locale: defaultLocale,
      depth: 0,
      select: { slug: true },
      overrideAccess: true,
    })
    .catch(() => null)
  return (english as { slug?: string | null } | null)?.slug || value
}

// Shared with the browser (the visual editor's new page), so it lives outside Payload's code.
export { slugify }

/**
 * Fills a new document's empty slug from the field it's made from, before validation (ADR-0013).
 * Payload's own generator runs in beforeChange, alongside the slug's validation, so a document
 * saved straight to published (a publisher's first save, or any job: Jobs have no drafts) was
 * refused for want of a slug. A document that has a slug keeps it: an address never changes by
 * itself. Nothing to make one from (a title only in another language): left to the editor.
 */
export const fillSlugFrom =
  (useAsSlug: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (value || (originalDoc as { slug?: unknown } | undefined)?.slug) return value
    const source = (data as Record<string, unknown> | undefined)?.[useAsSlug]
    return (typeof source === 'string' && slugify(source)) || value
  }

/** The slug, as an editor reads it: the end of the page's web address (ADR-0023). */
const ADDRESS = (slug: TextField): Pick<TextField, 'label' | 'admin'> => ({
  label: 'Web address',
  admin: {
    ...slug.admin,
    description:
      'The end of its address on the site, made from the title: lowercase words joined by dashes. Unlock it to change it; old links then need a redirect.',
  },
})

/** Payload's slug field, with a new document's slug filled before validation. */
export const docSlugField = (useAsSlug: string): Field =>
  slugField({
    useAsSlug,
    overrides: (row) => {
      const [checkbox, slug] = row.fields as [CheckboxField, TextField]
      return {
        ...row,
        fields: [
          checkbox,
          {
            ...slug,
            ...ADDRESS(slug),
            hooks: {
              ...slug.hooks,
              beforeValidate: [...(slug.hooks?.beforeValidate ?? []), fillSlugFrom(useAsSlug)],
            },
          },
        ],
      }
    },
  })

export const localizedSlugField = (): Field =>
  slugField({
    localized: true,
    overrides: (row) => {
      const [checkbox, slug] = row.fields as [CheckboxField, TextField]
      const generate = checkbox.hooks?.beforeChange?.[0]
      const fill = fillSlugFrom('title')
      return {
        ...row,
        fields: [
          {
            ...checkbox,
            hooks: {
              ...checkbox.hooks,
              beforeChange: generate
                ? [(args) => (args.req.locale === defaultLocale ? generate(args) : false)]
                : [],
            },
          },
          {
            ...slug,
            ...ADDRESS(slug),
            hooks: {
              ...slug.hooks,
              beforeValidate: [
                ...(slug.hooks?.beforeValidate ?? []),
                englishWhenEmpty,
                // In English only: other scripts can slugify to nothing (see above).
                (args) => (args.req.locale === defaultLocale ? fill(args) : args.value),
              ],
            },
          },
        ],
      }
    },
  })
