import type { CollectionBeforeChangeHook } from 'payload'

/**
 * The enquiry form's choices, onto the lead's own fields (ADR-0006): the project (its slug in
 * the "project" answer), who they are ("iAm") and the preferred visit date ("visitDate", typed
 * as DD / MM / YYYY or a date). Only on create, and only fields still empty, so sales can
 * correct a lead without the answers putting it back.
 */
export const leadFromAnswers: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create' || !data) return data
  const answers = (data.answers ?? {}) as Record<string, unknown>
  const text = (key: string) => {
    const value = answers[key]
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
  }

  const slug = text('project')
  if (slug && !data.project) {
    const { docs } = await req.payload.find({
      collection: 'projects',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (docs[0]) data.project = docs[0].id
  }

  const profile = text('iAm')
  if (profile && !data.profile) data.profile = profile

  const visit = text('visitDate')
  if (visit && !data.visitDate) {
    const date = visitDateOf(visit)
    if (date) data.visitDate = date
  }
  return data
}

/**
 * A visit date typed as DD / MM / YYYY (the form's hint; spaces, dots or dashes between), or an
 * ISO date, as an ISO date at noon UTC; null when it isn't a real date.
 */
export function visitDateOf(value: string): string | null {
  const dmy = /^(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})$/.exec(value)
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  const [day, month, year] = dmy
    ? [Number(dmy[1]), Number(dmy[2]), Number(dmy[3])]
    : iso
      ? [Number(iso[3]), Number(iso[2]), Number(iso[1])]
      : [0, 0, 0]
  if (!year) return null
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return null
  return date.toISOString()
}
