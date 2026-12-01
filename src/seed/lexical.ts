/**
 * Builders for rich-text values in seeds and fixtures: the Lexical JSON the default editor
 * (src/payload/fields/default-lexical.ts) stores, written as plain function calls.
 */
type TextNode = {
  type: 'text'
  text: string
  format: number
  detail: 0
  mode: 'normal'
  style: ''
  version: 1
}
type LinkNode = {
  type: 'link'
  fields: { linkType: 'custom'; url: string; newTab: boolean }
  children: TextNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 3
}
type Inline = TextNode | LinkNode
type ElementBase = { direction: 'ltr'; format: ''; indent: 0; version: 1 }
type ParagraphNode = ElementBase & { type: 'paragraph'; children: Inline[]; textFormat: 0 }
type ListItemNode = ElementBase & { type: 'listitem'; value: number; children: Inline[] }
type ListNode = ElementBase & {
  type: 'list'
  listType: 'bullet' | 'number'
  tag: 'ul' | 'ol'
  start: 1
  children: ListItemNode[]
}
type BlockNode = ParagraphNode | ListNode

export type RichTextValue = {
  root: ElementBase & { type: 'root'; children: BlockNode[] }
}

// Lexical's text format bits.
const BOLD = 1
const ITALIC = 2

const element = { direction: 'ltr', format: '', indent: 0, version: 1 } as const

export const text = (
  value: string,
  style: { bold?: boolean; italic?: boolean } = {},
): TextNode => ({
  type: 'text',
  text: value,
  format: (style.bold ? BOLD : 0) | (style.italic ? ITALIC : 0),
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

export const link = (url: string, label: string, newTab = false): LinkNode => ({
  type: 'link',
  fields: { linkType: 'custom', url, newTab },
  children: [text(label)],
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 3,
})

const inline = (parts: (string | Inline)[]) =>
  parts.map((part) => (typeof part === 'string' ? text(part) : part))

export const paragraph = (...parts: (string | Inline)[]): ParagraphNode => ({
  ...element,
  type: 'paragraph',
  textFormat: 0,
  children: inline(parts),
})

export const list = (kind: 'bullet' | 'number', items: (string | Inline[])[]): ListNode => ({
  ...element,
  type: 'list',
  listType: kind,
  tag: kind === 'bullet' ? 'ul' : 'ol',
  start: 1,
  children: items.map((item, index) => ({
    ...element,
    type: 'listitem',
    value: index + 1,
    children: inline(typeof item === 'string' ? [item] : item),
  })),
})

export const richText = (...children: BlockNode[]): RichTextValue => ({
  root: { ...element, type: 'root', children },
})
