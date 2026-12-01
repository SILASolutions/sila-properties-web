import { blockSummary } from '@/payload/admin-components/block-summary'

import { imagesOf, setAt, textsOf } from './fields'
import type { Section } from './layout-ops'
import { sectionIdOf } from './sections'
import type { CatalogBlock } from './server-shared'
import { DEFAULT_SPACING, DEFAULT_THEME, SPACINGS, THEMES } from '@/design/sections'

/**
 * What changed between two versions of a page (ADR-0027), in words: shown before publishing or
 * sending for review, and beside each earlier version in History. A section is followed by its
 * block's id, so a moved section is "moved", not removed and added again.
 */

/** A page's search and sharing fields, as the editor changes them. */
export type Meta = {
  title?: string | null
  description?: string | null
  image?: number | null
  noindex?: boolean | null
}

/** What the visual editor changes: the page's name, its sections, its search and sharing. */
export type PageDoc = { title: string; layout: Section[]; meta?: Meta | null }

export type Change = {
  kind: 'page' | 'added' | 'removed' | 'moved' | 'changed' | 'search'
  text: string
}

const BACKGROUND: Record<string, string> = Object.fromEntries(
  THEMES.map((theme) => [theme.value, theme.label]),
)
const SPACE: Record<string, string> = {
  ...Object.fromEntries(
    SPACINGS.map((step) => [step.value, step.value === 'none' ? 'none' : step.label]),
  ),
  custom: 'custom',
}
const SHOWN: Record<string, string> = {
  none: 'everywhere',
  mobile: 'not on phones',
  desktop: 'on phones only',
}
const LOOK = [
  ['theme', 'background', BACKGROUND, DEFAULT_THEME],
  ['spacingTop', 'space above', SPACE, DEFAULT_SPACING],
  ['spacingBottom', 'space below', SPACE, DEFAULT_SPACING],
  ['hideOn', 'shows', SHOWN, 'none'],
] as const

/** A section's name: its kind and what it says ("Split · Who we are"). */
export function sectionName(block: Section, catalog: readonly CatalogBlock[]): string {
  const kind = catalog.find((c) => c.slug === block.blockType)
  return [kind?.label ?? block.blockType, blockSummary(block)].filter(Boolean).join(' · ')
}

/** The sections out of their old order: all but the longest run that kept its order. */
function movedOf(before: readonly string[], after: readonly string[]): Set<string> {
  const kept = after.filter((id) => before.includes(id))
  const places = kept.map((id) => before.indexOf(id))
  // The longest increasing run of old places, by patience sorting, with links back.
  const tails: number[] = []
  const back: number[] = []
  places.forEach((place, i) => {
    let lo = 0
    let hi = tails.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (places[tails[mid]!]! < place) lo = mid + 1
      else hi = mid
    }
    back[i] = lo > 0 ? tails[lo - 1]! : -1
    tails[lo] = i
  })
  const stayed = new Set<string>()
  for (let i = tails.at(-1) ?? -1; i >= 0; i = back[i]!) stayed.add(kept[i]!)
  return new Set(kept.filter((id) => !stayed.has(id)))
}

const quote = (text: string | null | undefined) => `“${(text ?? '').trim() || '…'}”`
const short = (text: string, max = 40) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)

/** What differs inside one section: its words, its photos, its look, anything else. */
function sectionChanges(
  before: Section,
  after: Section,
  catalog: readonly CatalogBlock[],
): string[] {
  const kind = catalog.find((c) => c.slug === after.blockType)
  if (!kind) return JSON.stringify(before) === JSON.stringify(after) ? [] : ['its settings']
  const out: string[] = []

  const oldWords = new Map(textsOf(kind.schema, before, 's').map((t) => [t.path, t]))
  const words = textsOf(kind.schema, after, 's').filter(
    (t) => (oldWords.get(t.path)?.value ?? '') !== t.value,
  )
  const gone = [...oldWords.values()].filter(
    (t) => t.value && !textsOf(kind.schema, after, 's').some((n) => n.path === t.path),
  )
  if (words.length + gone.length)
    out.push(`words: ${[...words, ...gone].map((t) => t.label).join(', ')}`)

  const oldPhotos = new Map(imagesOf(kind.schema, before, 's').map((p) => [p.path, p.id]))
  const photos = imagesOf(kind.schema, after, 's').filter(
    (p) => (oldPhotos.get(p.path) ?? null) !== p.id,
  )
  if (photos.length) out.push(`photos: ${photos.map((p) => p.label).join(', ')}`)

  const was = (before.section ?? {}) as Record<string, string | null | undefined>
  const now = (after.section ?? {}) as Record<string, string | null | undefined>
  for (const [key, label, names, fallback] of LOOK) {
    const a = was[key] ?? fallback
    const b = now[key] ?? fallback
    if (a !== b) out.push(`${label} ${names[a] ?? a} → ${names[b] ?? b}`)
  }

  // Anything else: a list's items, a link, a setting only the form shows.
  const rest = (block: Section) => {
    let data: unknown = { ...block, section: undefined }
    for (const t of textsOf(kind.schema, block, 's')) data = setAt(data, t.path.slice(2), null)
    for (const p of imagesOf(kind.schema, block, 's')) data = setAt(data, p.path.slice(2), null)
    return JSON.stringify(data)
  }
  const otherSettings = (block: Section) => {
    const { theme, spacingTop, spacingBottom, hideOn, ...others } = (block.section ?? {}) as Record<
      string,
      unknown
    >
    void [theme, spacingTop, spacingBottom, hideOn]
    return JSON.stringify(others)
  }
  if (rest(before) !== rest(after) || otherSettings(before) !== otherSettings(after))
    out.push('other settings')
  return out
}

/** Everything that differs from `before` to `after`, in the order the page reads. */
export function describeChanges(
  before: PageDoc,
  after: PageDoc,
  catalog: readonly CatalogBlock[],
): Change[] {
  const changes: Change[] = []
  if (before.title !== after.title)
    changes.push({
      kind: 'page',
      text: `Page name: ${quote(before.title)} → ${quote(after.title)}`,
    })

  const oldIds = before.layout.map(sectionIdOf)
  const newIds = after.layout.map(sectionIdOf)
  const moved = movedOf(oldIds, newIds)
  after.layout.forEach((block, i) => {
    const id = newIds[i]!
    const name = sectionName(block, catalog)
    const at = oldIds.indexOf(id)
    if (at === -1) {
      changes.push({ kind: 'added', text: `Added: ${name}` })
      return
    }
    const inside = sectionChanges(before.layout[at]!, block, catalog)
    if (moved.has(id)) changes.push({ kind: 'moved', text: `Moved: ${name}` })
    if (inside.length) changes.push({ kind: 'changed', text: `${name}: ${inside.join('; ')}` })
  })
  before.layout.forEach((block, i) => {
    if (!newIds.includes(oldIds[i]!))
      changes.push({ kind: 'removed', text: `Removed: ${sectionName(block, catalog)}` })
  })

  const a = before.meta ?? {}
  const b = after.meta ?? {}
  if ((a.title ?? '') !== (b.title ?? ''))
    changes.push({ kind: 'search', text: `Search title: ${quote(short(b.title ?? ''))}` })
  if ((a.description ?? '') !== (b.description ?? ''))
    changes.push({ kind: 'search', text: 'Search description' })
  if ((a.image ?? null) !== (b.image ?? null)) changes.push({ kind: 'search', text: 'Share image' })
  if (Boolean(a.noindex) !== Boolean(b.noindex))
    changes.push({
      kind: 'search',
      text: b.noindex ? 'Kept out of search engines' : 'Shown to search engines',
    })
  return changes
}

/** The parts of a page the editor changes, from a page or a version as the API returns it. */
export function pageDocOf(data: {
  title?: string | null
  layout?: unknown
  meta?: unknown
}): PageDoc {
  const meta = (data.meta ?? {}) as Record<string, unknown>
  const image = meta.image
  return {
    title: data.title ?? '',
    layout: (Array.isArray(data.layout) ? data.layout : []) as Section[],
    meta: {
      title: (meta.title as string | null | undefined) ?? null,
      description: (meta.description as string | null | undefined) ?? null,
      image:
        typeof image === 'number'
          ? image
          : image && typeof image === 'object' && typeof (image as { id?: unknown }).id === 'number'
            ? (image as { id: number }).id
            : null,
      noindex: Boolean(meta.noindex),
    },
  }
}
