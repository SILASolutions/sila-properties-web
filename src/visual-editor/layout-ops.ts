/**
 * The visual editor's changes to a page's sections (ADR-0024), as plain functions on the layout:
 * each returns a new layout and leaves the old one as it was, so undo keeps every step.
 */
export type Section = Record<string, unknown> & { blockType: string; id?: string | null }

/** A row id as Payload makes them: 24 hex digits. */
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')

/** A copy with fresh row ids throughout, so it's a section of its own. */
export function fresh<T>(value: T): T {
  if (Array.isArray(value)) return value.map(fresh) as T
  if (!value || typeof value !== 'object') return value
  const out: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value)) {
    if (key === 'id') continue
    out[key] = fresh(item)
  }
  if ('id' in (value as object) || 'blockType' in (value as object)) out.id = newId()
  return out as T
}

export function move(layout: readonly Section[], index: number, by: -1 | 1): Section[] {
  const to = index + by
  if (to < 0 || to >= layout.length) return [...layout]
  const next = [...layout]
  const [moved] = next.splice(index, 1)
  next.splice(to, 0, moved!)
  return next
}

/** Moves a section to another place, as dragging it in the section list does. */
export function moveTo(layout: readonly Section[], from: number, to: number): Section[] {
  const next = [...layout]
  if (from < 0 || from >= layout.length) return next
  const [moved] = next.splice(from, 1)
  next.splice(Math.max(0, Math.min(to, next.length)), 0, moved!)
  return next
}

export function duplicate(layout: readonly Section[], index: number): Section[] {
  const next = [...layout]
  next.splice(index + 1, 0, fresh(layout[index]!))
  return next
}

export function remove(layout: readonly Section[], index: number): Section[] {
  return layout.filter((_, i) => i !== index)
}

export function insert(layout: readonly Section[], at: number, section: Section): Section[] {
  const next = [...layout]
  next.splice(Math.max(0, Math.min(at, layout.length)), 0, fresh(section))
  return next
}
