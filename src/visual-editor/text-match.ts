import type { EditableImage, EditableText } from './protocol'

/**
 * Which part of a drawn section shows which of its words and pictures (ADR-0024). The blocks
 * draw their fields' text as it is, give or take line breaks and the orange punctuation, so the
 * editor finds a field's element by its text rather than every block marking its own. Text
 * with a figure in it ({{stat:…}}) is drawn with the figure, so it's edited in the sidebar.
 */

/** Text as typed: what a field holds, read back from what's drawn. */
export function rawText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ''
  if (!(node instanceof Element)) return ''
  if (node.tagName === 'BR') return '\n'
  if (['SCRIPT', 'STYLE', 'SVG', 'CANVAS', 'TEMPLATE'].includes(node.tagName.toUpperCase()))
    return ''
  // Words that can't be seen aren't part of what's drawn (ADR-0028).
  if (node.classList.contains('visually-hidden')) return ''
  const parts: string[] = []
  let previousBlock = false
  for (const child of node.childNodes) {
    const isLine = child instanceof Element && child.classList.contains('line')
    const isParagraph = child instanceof Element && child.tagName === 'P'
    const text = rawText(child)
    if (isLine || isParagraph) {
      if (parts.length && text) parts.push(isParagraph ? '\n\n' : '\n')
      parts.push(text)
      previousBlock = true
    } else {
      if (previousBlock && text.trim()) parts.push(' ')
      parts.push(text)
      previousBlock = false
    }
  }
  return parts.join('')
}

/** Text compared as read: spaces and line breaks alike. */
export const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Text that shows a figure is drawn with the figure: it can't be typed over in place. */
export const hasFigure = (text: string) => /\{\{\s*stat:/.test(text)

// Words that can't be seen (a headline drawn as a logo) can't be typed over in place; the panel
// still lists them (ADR-0028).
const SKIP = 'script, style, svg, canvas, template, [data-sila-ui], .visually-hidden'

/**
 * Each field's element in a section: the innermost element whose text is the field's, each
 * element once, in the order the fields come.
 */
export function matchTexts(root: Element, texts: readonly EditableText[]): Map<Element, string> {
  const found = new Map<Element, string>()
  const elements = [...root.querySelectorAll('*')].filter((el) => !el.closest(SKIP))
  const textOf = new Map<Element, string>()
  const read = (el: Element) => {
    let text = textOf.get(el)
    if (text === undefined) {
      text = normalize(rawText(el))
      textOf.set(el, text)
    }
    return text
  }
  for (const { path, value } of texts) {
    const wanted = normalize(value)
    if (!wanted || hasFigure(value)) continue
    const matches = elements.filter((el) => !found.has(el) && read(el) === wanted)
    // The innermost: none of its own descendants matches too.
    const innermost = matches.find(
      (el) => !matches.some((other) => other !== el && el.contains(other)),
    )
    if (innermost) found.set(innermost, path)
  }
  return found
}

/** A file's name as the server serves it, resized ("13-300x395.jpg") or not. */
const fileMatcher = (filename: string) => {
  const dot = filename.lastIndexOf('.')
  const base = (dot > 0 ? filename.slice(0, dot) : filename).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|/)${base}(-\\d+x\\d+)?\\.[a-z0-9]+(\\?|$)`, 'i')
}

const urlsOf = (el: Element): string[] => {
  const urls: string[] = []
  if (el instanceof HTMLImageElement) urls.push(el.currentSrc || el.src)
  const background = el instanceof HTMLElement ? el.style.backgroundImage : ''
  for (const [, url] of background.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.push(url ?? '')
  return urls.map((url) => {
    try {
      // Next's image optimizer carries the file's address in its own: /_next/image?url=…
      const parsed = new URL(url, window.location.origin)
      return decodeURIComponent(parsed.searchParams.get('url') ?? parsed.pathname)
    } catch {
      return url
    }
  })
}

/**
 * Each picture's element in a section: the picture itself, or, for a picture drawn as tiles,
 * the frame that holds them.
 */
export function matchImages(root: Element, images: readonly EditableImage[]): Map<Element, string> {
  const found = new Map<Element, string>()
  const elements = [...root.querySelectorAll('img, [style*="background-image"]')]
  for (const { path, filename } of images) {
    const matcher = fileMatcher(filename)
    const hit = elements.find((el) => urlsOf(el).some((url) => matcher.test(url)))
    if (!hit) continue
    const frame = hit instanceof HTMLImageElement ? hit : (hit.closest('figure') ?? hit)
    if (!found.has(frame)) found.set(frame, path)
  }
  return found
}
