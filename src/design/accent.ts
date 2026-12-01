/**
 * One orange mark on a page (ADR-0029). Headlines set their closing marks apart (`HeadlineText`),
 * and exactly one of them on the page turns orange. The owner found an accent on every comma,
 * stop and ampersand "kinda annoying", and asked for one on a page, "mostly on fullstops".
 *
 * The choice, in the page's own order, the page's content before its footer:
 * 1. the first full stop that ends a headline (or one of its lines);
 * 2. else the first full stop in a headline;
 * 3. else the first mark that ends a headline (a question, say);
 * 4. else none.
 */
export const ACCENT = 'data-accent'

/** Whether a mark can be seen: a headline drawn only on phones is hidden on laptops. */
export type IsShown = (el: Element) => boolean

const shown: IsShown = (el) =>
  typeof el.checkVisibility === 'function' ? el.checkVisibility() : el.getClientRects().length > 0

/** The mark that carries the page's accent, or null when the page has none. */
export function pickAccent(root: ParentNode, isShown: IsShown = shown): Element | null {
  for (const scope of [root.querySelector('main'), root.querySelector('footer')]) {
    if (!scope) continue
    const marks = [...scope.querySelectorAll('.punct')].filter(isShown)
    const stop = (el: Element) => el.textContent === '.'
    const ends = (el: Element) => el.hasAttribute('data-end')
    const chosen =
      marks.find((el) => stop(el) && ends(el)) ?? marks.find(stop) ?? marks.find(ends) ?? null
    if (chosen) return chosen
  }
  return null
}

/** Gives the accent to the chosen mark, and takes it from any other. */
export function markAccent(root: ParentNode & Node, isShown: IsShown = shown): Element | null {
  const chosen = pickAccent(root, isShown)
  for (const el of root.querySelectorAll(`.punct[${ACCENT}]`))
    if (el !== chosen) el.removeAttribute(ACCENT)
  if (chosen && !chosen.hasAttribute(ACCENT)) chosen.setAttribute(ACCENT, '')
  return chosen
}
