import type { Field } from 'payload'

/**
 * What a section holds, as the visual editor shows it (ADR-0024): its words, its pictures and
 * its lists, each with a plain name, by its place in the page's data. The schema is taken from
 * the Pages collection's blocks on the server, small enough to hand to the browser.
 */
export type SchemaField = {
  name?: string
  type: string
  label?: string
  /** Groups, arrays and layout fields: what's inside. */
  fields?: SchemaField[]
  /** Upload fields: the collection. */
  relationTo?: string
  /** Arrays: what one row is called ("Button"). */
  singular?: string
}

const humanize = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase())
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase())

/** A label as written: a string, or its first language. */
const written = (label: unknown): string | undefined => {
  if (typeof label === 'string') return label
  if (label && typeof label === 'object') {
    const first = Object.values(label as Record<string, unknown>)[0]
    if (typeof first === 'string') return first
  }
  return undefined
}

const labelOf = (field: Field): string | undefined =>
  written('label' in field ? field.label : undefined) ??
  ('name' in field && typeof field.name === 'string' ? humanize(field.name) : undefined)

/** Fields an editor never types into: the design settings, names and hidden plumbing. */
const LEFT_OUT = new Set(['section', 'blockName', 'id', 'blockIntro'])

/** A server field list, as the editor's schema. */
export function toSchema(fields: readonly Field[]): SchemaField[] {
  const out: SchemaField[] = []
  for (const field of fields) {
    const name = 'name' in field ? field.name : undefined
    if (name && LEFT_OUT.has(name)) continue
    const admin = 'admin' in field ? (field.admin as { hidden?: boolean; disabled?: boolean }) : {}
    if (admin?.hidden || admin?.disabled) continue
    switch (field.type) {
      case 'text':
      case 'textarea':
        out.push({ name, type: field.type, label: labelOf(field) })
        break
      case 'upload':
        out.push({
          name,
          type: 'upload',
          label: labelOf(field),
          relationTo: typeof field.relationTo === 'string' ? field.relationTo : undefined,
        })
        break
      case 'group':
        out.push({ name, type: 'group', label: labelOf(field), fields: toSchema(field.fields) })
        break
      case 'array':
        out.push({
          name,
          type: 'array',
          label: written(field.labels?.plural) ?? labelOf(field),
          singular: written(field.labels?.singular),
          fields: toSchema(field.fields),
        })
        break
      case 'row':
      case 'collapsible':
        out.push(...toSchema(field.fields))
        break
      case 'tabs':
        for (const tab of field.tabs) {
          const inner = toSchema(tab.fields)
          if ('name' in tab && tab.name)
            out.push({ name: tab.name, type: 'group', label: tab.name, fields: inner })
          else out.push(...inner)
        }
        break
      default:
        break
    }
  }
  return out
}

export type Found<T> = { path: string; label: string } & T

type Data = Record<string, unknown>

/** Every piece of a section's data its schema names, by kind, with a trail of names. */
function walk(
  schema: readonly SchemaField[],
  data: Data | null | undefined,
  path: string,
  trail: string[],
  visit: (field: SchemaField, value: unknown, path: string, label: string) => void,
) {
  for (const field of schema) {
    if (!field.name) continue
    const at = `${path}.${field.name}`
    const value = data?.[field.name]
    const label = [...trail, field.label ?? field.name].join(' › ')
    if (field.type === 'group') {
      // A group that is all a row holds ("Button 1 › Button › Label") adds nothing to its name.
      const own = schema.length === 1 && trail.length ? [] : [field.label ?? field.name]
      walk(field.fields ?? [], value as Data, at, [...trail, ...own], visit)
    } else if (field.type === 'array') {
      visit(field, value, at, label)
      const rows = Array.isArray(value) ? (value as Data[]) : []
      rows.forEach((row, i) =>
        walk(
          field.fields ?? [],
          row,
          `${at}.${i}`,
          [...trail, `${field.singular ?? field.label ?? field.name} ${i + 1}`],
          visit,
        ),
      )
    } else {
      visit(field, value, at, label)
    }
  }
}

/** A section's words: its text fields, filled or not. */
export function textsOf(schema: readonly SchemaField[], data: Data, path: string) {
  const out: Found<{ value: string; multiline: boolean }>[] = []
  walk(schema, data, path, [], (field, value, at, label) => {
    if (field.type === 'text' || field.type === 'textarea')
      out.push({
        path: at,
        label,
        value: typeof value === 'string' ? value : '',
        multiline: field.type === 'textarea',
      })
  })
  return out
}

/** A section's pictures: its upload fields, with the media's id when one is chosen. */
export function imagesOf(schema: readonly SchemaField[], data: Data, path: string) {
  const out: Found<{ id: number | null }>[] = []
  walk(schema, data, path, [], (field, value, at, label) => {
    // A link's `file` is a document to download (a PDF), not a photo on the page.
    if (field.type !== 'upload' || field.name === 'file') return
    const id =
      typeof value === 'number'
        ? value
        : value && typeof value === 'object' && typeof (value as { id?: unknown }).id === 'number'
          ? (value as { id: number }).id
          : null
    out.push({ path: at, label, id })
  })
  return out
}

/** A section's lists, by how many items each has. */
export function listsOf(schema: readonly SchemaField[], data: Data, path: string) {
  const out: Found<{ count: number }>[] = []
  walk(schema, data, path, [], (field, value, at, label) => {
    if (field.type === 'array')
      out.push({ path: at, label, count: Array.isArray(value) ? value.length : 0 })
  })
  return out
}

const keysOf = (path: string) =>
  path.split('.').map((key) => (/^\d+$/.test(key) ? Number(key) : key))

/** The value at a place in the data ("layout.1.header.title"). */
export function getAt(data: unknown, path: string): unknown {
  return keysOf(path).reduce<unknown>(
    (node, key) =>
      node && typeof node === 'object'
        ? (node as Record<string | number, unknown>)[key]
        : undefined,
    data,
  )
}

/** The data with one value changed, everything else shared; missing groups are made. */
export function setAt<T>(data: T, path: string, value: unknown): T {
  const keys = keysOf(path)
  const put = (node: unknown, i: number): unknown => {
    const key = keys[i]!
    const base: Record<string | number, unknown> | unknown[] = Array.isArray(node)
      ? [...node]
      : node && typeof node === 'object'
        ? { ...(node as Record<string, unknown>) }
        : typeof key === 'number'
          ? []
          : {}
    const next =
      i === keys.length - 1 ? value : put((base as Record<string | number, unknown>)[key], i + 1)
    ;(base as Record<string | number, unknown>)[key] = next
    return base
  }
  return put(data, 0) as T
}
