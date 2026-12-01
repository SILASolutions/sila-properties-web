import type { Payload, TypedUser } from 'payload'

/**
 * The dashboard's 30-day view of leads (BLUEPRINT §8.1): how many arrived, by project (SILA
 * Properties, ADR-0009), by division and by source. What the user can't read isn't counted.
 */
export type Tally = { label: string; count: number }[]

const DAY = 24 * 60 * 60 * 1000

/** Counts by a label, most first (ties alphabetically). */
export function tallyBy<T>(items: readonly T[], labelOf: (item: T) => string): Tally {
  const counts = new Map<string, number>()
  for (const item of items) {
    const label = labelOf(item)
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return [...counts]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

export async function leadsReport(payload: Payload, user: TypedUser, days = 30, now = Date.now()) {
  const { docs } = await payload
    .find({
      collection: 'leads',
      where: { createdAt: { greater_than_equal: new Date(now - days * DAY).toISOString() } },
      select: { division: true, project: true, source: true },
      populate: { divisions: { name: true }, projects: { name: true } },
      depth: 1,
      pagination: false,
      overrideAccess: false,
      user,
    })
    .catch(() => ({ docs: [] }))
  const division = (lead: (typeof docs)[number]) =>
    lead.division && typeof lead.division === 'object' ? lead.division.name : 'No division'
  const project = (lead: (typeof docs)[number]) =>
    lead.project && typeof lead.project === 'object' ? lead.project.name : 'No project'
  return {
    days,
    total: docs.length,
    byProject: tallyBy(docs, project),
    byDivision: tallyBy(docs, division),
    bySource: tallyBy(docs, (lead) => lead.source || 'direct'),
  }
}
