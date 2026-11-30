/**
 * Block seeds (src/blocks/*\/seed.ts) are written the way the kitchen sink renders them: related
 * documents populated (`statDoc`, `refImage`, a division, the enquiry form). The database wants
 * ids. `toInput` swaps each populated document for its id, looked up by the document's natural key,
 * drops row ids (Payload makes new ones; seeds reuse rows across pages), and turns a link to a
 * seeded page's path into a link to the page itself, so it follows the page if its slug changes.
 */

export type SeedRefs = {
  /** A stat's id by key. */
  stat: (key: string) => number
  /**
   * A media document's id for a reference image (by file name, with the alt text and focal
   * point the seed gives it), or null while its file isn't supplied: the frame stays empty.
   */
  media: (image: SeedImage) => number | null
  /** A division's id by slug. */
  division: (slug: string) => number
  /** A form's id by title. */
  form: (title: string) => number
  /** A project's id by slug. */
  project: (slug: string) => number
  /** A client's id by name. */
  client: (name: string) => number
  /** A seeded page's id by its path ("/contact"), or undefined for any other URL. */
  page: (path: string) => number | undefined
}

export type SeedImage = { filename: string; alt: string; focalX?: number; focalY?: number }

type Plain = Record<string, unknown>

const isPlain = (value: unknown): value is Plain =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const isDoc = (value: Plain) => typeof value.createdAt === 'string'
const isStat = (value: Plain) =>
  isDoc(value) && typeof value.key === 'string' && typeof value.value === 'string'
const isMedia = (value: Plain) =>
  typeof value.mimeType === 'string' && typeof value.filename === 'string'
const isDivision = (value: Plain) =>
  isDoc(value) && typeof value.slug === 'string' && 'cardLine' in value
const isForm = (value: Plain) =>
  isDoc(value) && Array.isArray(value.fields) && typeof value.title === 'string'
const isProject = (value: Plain) => isDoc(value) && typeof value.slug === 'string' && 'geo' in value
const isClient = (value: Plain) =>
  isDoc(value) && typeof value.name === 'string' && 'showOnHome' in value

/** An external link to a seeded page becomes a link to that page. */
function linkTo(value: Plain, refs: SeedRefs): Plain | null {
  if (value.type !== 'external' || typeof value.url !== 'string') return null
  const page = refs.page(value.url)
  if (page === undefined) return null
  const { url: _url, ...rest } = value
  return { ...rest, type: 'internal', page }
}

const imageOf = (value: Plain): SeedImage => ({
  filename: String(value.filename),
  alt: String(value.alt ?? ''),
  focalX: typeof value.focalX === 'number' ? value.focalX : undefined,
  focalY: typeof value.focalY === 'number' ? value.focalY : undefined,
})

/** Every reference image in seed data, so the seed can upload the supplied ones first. */
export function imagesIn(value: unknown, found: SeedImage[] = []): SeedImage[] {
  if (Array.isArray(value)) value.forEach((item) => imagesIn(item, found))
  else if (isPlain(value)) {
    if (isMedia(value)) found.push(imageOf(value))
    else Object.values(value).forEach((item) => imagesIn(item, found))
  }
  return found
}

export function toInput<T>(value: T, refs: SeedRefs): T {
  return convert(value, refs) as T
}

function convert(value: unknown, refs: SeedRefs): unknown {
  if (Array.isArray(value)) return value.map((item) => convert(item, refs))
  if (!isPlain(value)) return value
  if (isMedia(value)) return refs.media(imageOf(value))
  if (isStat(value)) return refs.stat(String(value.key))
  if (isDivision(value)) return refs.division(String(value.slug))
  if (isForm(value)) return refs.form(String(value.title))
  if (isProject(value)) return refs.project(String(value.slug))
  if (isClient(value)) return refs.client(String(value.name))

  const source = linkTo(value, refs) ?? value
  const out: Plain = {}
  for (const [key, item] of Object.entries(source)) {
    if (key === 'id') continue
    out[key] = convert(item, refs)
  }
  return out
}
