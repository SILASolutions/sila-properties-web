/** Whether a value holds words: a non-empty string, or rich text with a text node. */
export function hasText(value: unknown): boolean {
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.some(hasText)
  if (!value || typeof value !== 'object') return false
  const node = value as Record<string, unknown>
  if ('root' in node) return hasText((node.root as { children?: unknown } | null)?.children)
  if (node.type === 'text') return hasText(node.text)
  return 'children' in node ? hasText(node.children) : false
}
