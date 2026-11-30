import type { SectionSettings } from '@/payload-types'

/**
 * The visual editor (ADR-0024) finds each section of a page by its block's id, which stays the
 * same when sections move (their places change before the page is drawn again). In draft mode
 * the page route gives each block's settings that id, and the Section primitive writes it out as
 * `data-sila-section`; the public site never carries it.
 */
const EDIT_ID = '__editId'

type WithId = { [EDIT_ID]?: string }

/** The layout, each block's settings carrying its block's id (or its place, if it has none). */
export function withEditIds<T extends { id?: string | null; section?: SectionSettings | null }>(
  layout: readonly T[] | null | undefined,
): T[] {
  return (layout ?? []).map((block, index) => ({
    ...block,
    section: { ...block.section, [EDIT_ID]: block.id || String(index) } as SectionSettings,
  }))
}

/** A block's id, when the page is drawn for the visual editor. */
export const editIdOf = (section: SectionSettings | null | undefined): string | undefined => {
  const id = (section as WithId | null | undefined)?.[EDIT_ID]
  return typeof id === 'string' ? id : undefined
}

/** How the editor names a block in the page: its id, or its place if it has none. */
export const sectionIdOf = (block: { id?: string | null }, index: number) =>
  block.id || String(index)
