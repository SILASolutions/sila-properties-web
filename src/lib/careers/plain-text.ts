/** A rich-text value's words, for a meta description: its text nodes, spaced, trimmed to a length. */
export function plainText(value: unknown, max = 160): string {
  const words: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const record = node as { type?: string; text?: unknown; children?: unknown; root?: unknown }
    if (record.root) return walk(record.root)
    if (record.type === 'text' && typeof record.text === 'string') words.push(record.text)
    if (Array.isArray(record.children)) {
      record.children.forEach(walk)
      if (record.type === 'paragraph' || record.type === 'heading' || record.type === 'listitem') {
        words.push(' ')
      }
    }
  }
  walk(value)
  const text = words.join('').replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text
}
