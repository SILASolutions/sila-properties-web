import { expect } from 'vitest'

/** Every non-empty text node under an element, trimmed. */
export function textNodes(root: Element): string[] {
  const walker = root.ownerDocument.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */)
  const out: string[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.trim()
    if (text) out.push(text)
  }
  return out
}

/** Every string in a block's data, however deeply nested (labels, titles, items …). */
export function fieldStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(fieldStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(fieldStrings)
  return []
}

/**
 * CLAUDE.md content rule 1, checked on the output: each piece of visible text comes from the
 * block's fields (or the given extras, such as computed indexes or live stat values).
 */
export function expectOnlyFieldText(
  root: Element,
  data: unknown,
  extras: string[] = [],
  resolve: (text: string) => string = (text) => text,
) {
  const allowed = [...fieldStrings(data).map(resolve), ...extras].join('\n')
  for (const text of textNodes(root))
    expect(allowed, `"${text}" isn't from a field`).toContain(text)
}
