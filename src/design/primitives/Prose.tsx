import type { SerializedLinkNode } from '@payloadcms/richtext-lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'
import type { ComponentProps, ReactNode } from 'react'

import type { Locale } from '@/i18n/config'
import { cx } from '@/lib/cx'
import { hrefFor } from '@/lib/links'
import { resolveStatTokens } from '@/lib/stat-tokens'
import type { LinkField } from '@/payload-types'

type Props = {
  /** A rich-text field's value, from the default editor (src/payload/fields/default-lexical.ts). */
  data: ComponentProps<typeof RichText>['data'] | null | undefined
  /** Stat values by key, for `{{stat:key}}` tokens in the text. */
  stats: Readonly<Record<string, string>>
  locale: Locale
  className?: string
}

// Lexical's text format bits; the editor allows bold and italic only.
const BOLD = 1
const ITALIC = 2

/** Where a link points: a document picked in the editor, or a typed URL. */
function linkHref(fields: SerializedLinkNode['fields'], locale: Locale): string | undefined {
  if (fields.linkType === 'internal') {
    const doc = fields.doc as { relationTo: string; value: unknown } | null | undefined
    if (!doc) return undefined
    const link: Partial<LinkField> =
      doc.relationTo === 'pages'
        ? { type: 'internal', page: doc.value as LinkField['page'] }
        : { type: 'document', document: doc as LinkField['document'] }
    return hrefFor(link, locale) ?? undefined
  }
  return hrefFor({ type: 'external', url: fields.url ?? null }, locale) ?? undefined
}

/**
 * Rich text in the site's type: stat tokens become the live figures, links resolve like every
 * other CMS link (with the locale), and the editor's bold and italic map to strong and em.
 */
export function Prose({ data, stats, locale, className }: Props) {
  if (!data) return null

  const anchor = (node: SerializedLinkNode, children: ReactNode) => {
    const newTab = Boolean(node.fields.newTab)
    return (
      <a
        href={linkHref(node.fields, locale)}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
      >
        {children}
      </a>
    )
  }

  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    text: ({ node }) => {
      let content: ReactNode = resolveStatTokens(node.text, stats)
      if (node.format & BOLD) content = <strong>{content}</strong>
      if (node.format & ITALIC) content = <em>{content}</em>
      return content
    },
    link: ({ node, nodesToJSX }) => anchor(node, nodesToJSX({ nodes: node.children })),
    autolink: ({ node, nodesToJSX }) =>
      anchor(node as unknown as SerializedLinkNode, nodesToJSX({ nodes: node.children })),
  })

  return (
    <RichText
      className={cx('prose', className)}
      converters={converters}
      data={data}
      disableIndent
      disableTextAlign
    />
  )
}
