/**
 * A gentle note when words outgrow their space (ADR-0027). The page measures each piece of text
 * it shows: how many lines it takes, whether a word is wider than its column, and whether it's a
 * headline. The editor compares the lines with what the text took when the page was opened, on
 * the same screen size, and words the note. It never stops anyone typing.
 */
export type Measure = {
  path: string
  lines: number
  /** A word wider than its column, or text past its section's edge. */
  wide: boolean
  /** A heading or display-size text, which the design sets in few lines. */
  headline: boolean
}

export function fitNote(measure: Measure, startLines: number): string | null {
  if (measure.wide)
    return 'A word is wider than its column on this screen. A shorter word fits, or a line break typed in the panel.'
  if (measure.headline && measure.lines >= 3 && measure.lines > startLines)
    return `This headline now runs to ${measure.lines} lines on this screen; it had ${startLines}. Headlines read best short: try fewer words.`
  return null
}

/**
 * How many lines an element's text takes: its text's own boxes, one per line it runs on, counted
 * once per line (a headline's spans and lines share a line's top, give or take a pixel).
 */
export function linesOf(el: Element): number {
  const doc = el.ownerDocument
  const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const boxes: DOMRect[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    const range = doc.createRange()
    range.selectNodeContents(node)
    for (const box of range.getClientRects()) if (box.width > 0 && box.height > 0) boxes.push(box)
    range.detach()
  }
  boxes.sort((a, b) => a.top - b.top)
  let lines = 0
  let top = Number.NEGATIVE_INFINITY
  for (const box of boxes)
    if (box.top - top > box.height / 2) {
      lines++
      top = box.top
    }
  return Math.max(1, lines)
}

/** Whether a word is wider than its column, or the text runs past its section's edge. */
export function isWide(el: HTMLElement): boolean {
  if (el.scrollWidth > el.clientWidth + 1) return true
  const section = el.closest('[data-sila-section]')
  if (!section) return false
  return el.getBoundingClientRect().right > section.getBoundingClientRect().right + 1
}

/** A heading, or text at display size (28px or more). */
export function isHeadline(el: HTMLElement): boolean {
  if (el.closest('h1, h2, h3')) return true
  const size = Number.parseFloat(el.ownerDocument.defaultView?.getComputedStyle(el).fontSize ?? '')
  return size >= 28
}
