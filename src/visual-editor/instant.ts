import type { SectionInfo, SectionLook } from './protocol'

/**
 * Changes shown at once (ADR-0027). The page in the editor's frame is changed in place when a
 * section's look changes, or sections are moved, copied, added or removed, before the change is
 * saved and the page drawn again. Each change matches what the server will draw:
 * - a look changes the classes and variables the Section primitive writes from those settings;
 * - a moved section is moved, a removed one hidden;
 * - a copy is a copy of its section, and a new section shows its kind's picture until the page
 *   is drawn with it.
 * Only what changed since the page was drawn is touched, so a block that draws itself differently
 * from its settings is left as the server drew it.
 */

const THEME_CLASS: Record<string, string> = { cotton: 'cotton', ink: 'dark', navy: 'navy' }
/** The spacing presets in frame px, as src/blocks/section-props.ts reads them. */
const SPACE: Record<string, number | null> = { none: null, '72': 72, '96': 96, '150': 150 }

export const SECTION = '[data-sila-section]'
export const GONE = 'data-sila-gone'
const sectionIdAttr = 'data-sila-section'

export const sectionSelector = (id: string) => `[${sectionIdAttr}="${CSS.escape(id)}"]`

/** The page's sections, top level only (a block may hold sections of its own), in page order. */
export const topSections = (root: ParentNode): HTMLElement[] =>
  [...root.querySelectorAll<HTMLElement>(SECTION)].filter(
    (el) => !el.parentElement?.closest(SECTION),
  )

/** Applies a change of look to a section as the Section primitive draws it: only what changed. */
export function applyLook(el: HTMLElement, before: SectionLook, after: SectionLook) {
  // The home story's frame isn't a Section: its look is drawn by the server only.
  if (!el.hasAttribute('data-theme')) return
  if (after.theme !== before.theme) {
    Object.values(THEME_CLASS).forEach((c) => el.classList.remove(c))
    const theme = after.theme in THEME_CLASS ? after.theme : 'cotton'
    el.classList.add(THEME_CLASS[theme]!)
    el.setAttribute('data-theme', theme)
  }
  const space = (value: string, className: string, desktop: string, mobile: string) => {
    // Custom spacing is set in the form; it's left as drawn.
    if (!(value in SPACE)) return
    const px = SPACE[value]
    el.classList.toggle(className, px !== null)
    el.style.removeProperty(mobile)
    if (px === null || px === undefined) el.style.removeProperty(desktop)
    else el.style.setProperty(desktop, String(px))
  }
  if (after.spacingTop !== before.spacingTop) space(after.spacingTop, 'ptv', '--pt', '--mp')
  if (after.spacingBottom !== before.spacingBottom)
    space(after.spacingBottom, 'pbv', '--pb', '--mb')
  if (after.hideOn !== before.hideOn) {
    el.classList.toggle('hide-m', after.hideOn === 'mobile')
    el.classList.toggle('show-m', after.hideOn === 'desktop')
  }
}

/** A copy of a section, as a new section of its own until the page is drawn with it. */
function copyOf(source: HTMLElement, id: string): HTMLElement {
  const copy = source.cloneNode(true) as HTMLElement
  copy.setAttribute(sectionIdAttr, id)
  copy.removeAttribute(GONE)
  // No two elements share an id, and the copy isn't being typed in.
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  copy.removeAttribute('id')
  copy.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'))
  return copy
}

/** A new section, as its kind's picture, until the page is drawn with it. */
function placeholder(doc: Document, info: SectionInfo): HTMLElement {
  const box = doc.createElement('section')
  box.setAttribute(sectionIdAttr, info.id)
  box.setAttribute('data-sila-new', '')
  box.className = 'sila-ve-new'
  if (info.thumbnail) {
    const picture = doc.createElement('img')
    picture.src = info.thumbnail
    picture.alt = ''
    box.append(picture)
  }
  const caption = doc.createElement('span')
  caption.textContent = `${info.name}: drawing it…`
  box.append(caption)
  return box
}

/**
 * Keeps the page in the frame in step with the editor's sections. The first sections it's given
 * describe the page as drawn; after that, each call changes the page to match and says whether
 * any section was moved, added or removed (the page must then be drawn afresh, not in place).
 */
export function createReconciler(doc: Document) {
  let drawn: Set<string> | null = null
  const looks = new Map<string, SectionLook>()
  const find = (id: string) =>
    topSections(doc).find((el) => el.getAttribute(sectionIdAttr) === id) ?? null

  return function reconcile(sections: readonly SectionInfo[]): boolean {
    if (!drawn) {
      drawn = new Set(sections.map((s) => s.id))
      sections.forEach((s) => looks.set(s.id, s.look))
      return false
    }
    let changed = false
    const wanted = new Set(sections.map((s) => s.id))
    const order: HTMLElement[] = []

    for (const info of sections) {
      let el = find(info.id)
      if (!el) {
        // On the page's list but not drawn: outside its dates, so the page doesn't show it.
        if (drawn.has(info.id)) continue
        const source = info.copyOf ? find(info.copyOf) : null
        el = source ? copyOf(source, info.id) : placeholder(doc, info)
        const after = order.at(-1)
        if (after) after.after(el)
        else (topSections(doc)[0] ?? doc.querySelector('main'))?.before(el)
        if (!el.isConnected) doc.querySelector('main')?.append(el)
        looks.set(info.id, (info.copyOf && looks.get(info.copyOf)) || info.look)
        changed = true
      }
      if (el.hasAttribute(GONE)) {
        el.removeAttribute(GONE)
        changed = true
      }
      const before = looks.get(info.id)
      if (before) applyLook(el, before, info.look)
      looks.set(info.id, info.look)
      order.push(el)
    }

    for (const el of topSections(doc)) {
      const id = el.getAttribute(sectionIdAttr) ?? ''
      if (!wanted.has(id) && !el.hasAttribute(GONE)) {
        el.setAttribute(GONE, '')
        changed = true
      }
    }

    // Put them in order, moving only those out of place.
    const shown = () => topSections(doc).filter((el) => !el.hasAttribute(GONE))
    for (let i = 0; i < order.length; i++) {
      const el = order[i]!
      if (shown()[i] === el) continue
      if (i === 0) shown()[0]?.before(el)
      else order[i - 1]!.after(el)
      changed = true
    }
    return changed
  }
}

/** Where the page is scrolled: the first section in view, and its top's distance from the top. */
export function anchorOf(doc: Document): { id: string | null; offset: number } {
  for (const el of topSections(doc)) {
    if (el.hasAttribute(GONE)) continue
    const box = el.getBoundingClientRect()
    if (box.bottom > 0) return { id: el.getAttribute(sectionIdAttr), offset: box.top }
  }
  return { id: null, offset: 0 }
}

/** Scrolls so that section's top is where the other page had it. */
export function scrollToAnchor(win: Window, id: string | null, offset: number) {
  const el = id
    ? (topSections(win.document).find((s) => s.getAttribute(sectionIdAttr) === id) ?? null)
    : null
  const top = el ? el.getBoundingClientRect().top + win.scrollY - offset : 0
  win.scrollTo({ top: Math.max(0, top), behavior: 'instant' })
}

/** Waits until the photos in view are drawn, or a moment at most. */
export async function photosInView(win: Window, within = 1500): Promise<void> {
  const loading = [...win.document.images].filter((img) => {
    if (img.complete) return false
    const box = img.getBoundingClientRect()
    return box.width > 0 && box.bottom > 0 && box.top < win.innerHeight
  })
  const loaded = Promise.all(
    loading.map(
      (img) =>
        new Promise<void>((done) => {
          img.addEventListener('load', () => done(), { once: true })
          img.addEventListener('error', () => done(), { once: true })
        }),
    ),
  )
  await Promise.race([loaded, new Promise((done) => win.setTimeout(done, within))])
}
