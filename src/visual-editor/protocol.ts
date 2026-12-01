/**
 * The visual editor (ADR-0024) and the page it shows talk by window messages: the editor is the
 * admin's window, the page is the site in draft mode in an iframe of the same origin.
 */
import type { Measure } from './fit'

export const CHANNEL = 'sila-visual'

/** A piece of text the page shows, by its place in the page's data ("layout.1.header.title"). */
export type EditableText = { path: string; value: string }
/** A picture the page shows, by its place in the data and its file's name. */
export type EditableImage = { path: string; filename: string }
/** A section's look: its settings' own values (background, space above and below, where it shows). */
export type SectionLook = {
  theme: string
  spacingTop: string
  spacingBottom: string
  hideOn: string
}
export type SectionInfo = {
  index: number
  /** Its block's id, which the page's section carries as `data-sila-section`. */
  id: string
  /** What the editor calls it: its kind and what it says ("Split · Who we are"). */
  name: string
  texts: EditableText[]
  images: EditableImage[]
  /** Shown at once when it changes, before the page is drawn again (ADR-0027). */
  look: SectionLook
  /** A section the page hasn't drawn yet: the one it copies, if it's a copy… */
  copyOf?: string
  /** …or its kind's picture, until the page is drawn again with it. */
  thumbnail?: string
  /** Review notes still open on it (ADR-0027). */
  notes?: number
}

export type SectionAction = 'up' | 'down' | 'duplicate' | 'delete' | 'settings'

/** From the editor to the page. */
export type ToPage =
  /**
   * The editor is listening. The page may have said it was ready before the editor was, and been
   * missed: it says so again.
   */
  | { type: 'hello' }
  | { type: 'sections'; sections: SectionInfo[] }
  | { type: 'refresh' }
  | { type: 'select'; index: number | null }
  | { type: 'scrollTo'; index: number }
  /** A page drawn afresh behind the one shown: scroll to where that one is, then say so. */
  | { type: 'scrollToAnchor'; id: string | null; offset: number }
  /** Notes on words that outgrow their space, by their place in the data (ADR-0027). */
  | { type: 'notes'; notes: Record<string, string> }
  /** Someone else has the page: look, don't change (ADR-0027). */
  | { type: 'readonly'; on: boolean }

/** From the page to the editor. */
export type ToEditor =
  | { type: 'ready' }
  /** Where the page is scrolled: the first section in view, and how far its top is from the top. */
  | { type: 'anchor'; id: string | null; offset: number }
  /** Scrolled as asked, with the photos in view drawn: ready to be shown. */
  | { type: 'settled' }
  /** Sections were moved, added or removed in place: draw the page afresh, not in place. */
  | { type: 'reload' }
  /** How the page's words fit their space: lines, width, and whether each is a headline. */
  | { type: 'measure'; items: Measure[] }
  | { type: 'select'; index: number }
  | { type: 'text'; path: string; value: string }
  | { type: 'textDone'; path: string }
  | { type: 'image'; path: string }
  | { type: 'insert'; at: number }
  | { type: 'action'; index: number; action: SectionAction }
  /** Ctrl+Z and Ctrl+Y pressed while the page has the keyboard. */
  | { type: 'key'; key: 'undo' | 'redo' }

type Envelope<T> = T & { channel: typeof CHANNEL }

export function send<T extends ToPage | ToEditor>(target: Window | null | undefined, message: T) {
  target?.postMessage(
    { channel: CHANNEL, ...message } satisfies Envelope<T>,
    window.location.origin,
  )
}

/** A message on the channel, from this site only. */
export function received<T extends ToPage | ToEditor>(event: MessageEvent): T | null {
  if (event.origin !== window.location.origin) return null
  const data = event.data as Partial<Envelope<T>> | null
  return data && typeof data === 'object' && data.channel === CHANNEL
    ? (data as unknown as T)
    : null
}
