import type { CollectionSlug, GlobalSlug, Payload, TypedUser, Where } from 'payload'

import { canPublish, hasRole } from '../access/roles'
import { switchedOff } from '../switched-off'
import { leadsReport, type Tally } from '../collections/Leads/report'
import { whenInIndia } from './when'

/**
 * The admin dashboard's work queue (M4): reviews waiting, scheduled publishes, recent leads and
 * the last 30 days of leads by project (or division) and source (sales and super admins, M8).
 */
type Props = { payload: Payload; user?: TypedUser | null }

/** Collections with the review workflow, and the field that names a document. */
const WITH_REVIEW: { slug: CollectionSlug; title: string }[] = [
  { slug: 'pages', title: 'title' },
  { slug: 'insights', title: 'title' },
  { slug: 'projects', title: 'name' },
  { slug: 'downloads', title: 'title' },
  { slug: 'divisions', title: 'name' },
  { slug: 'stats', title: 'label' },
  { slug: 'people', title: 'name' },
  { slug: 'milestones', title: 'text' },
  { slug: 'sectors', title: 'name' },
  { slug: 'clients', title: 'name' },
]
// A switched-off module has nothing to review (src/payload/switched-off.ts).
const REVIEWED = WITH_REVIEW.filter((collection) => !switchedOff(collection.slug))

/** Globals with the review workflow. */
const REVIEWED_GLOBALS: GlobalSlug[] = [
  'header',
  'footer',
  'ui-strings',
  'module-strings',
  'announcement-bar',
  'cookie-consent',
]

const box: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  padding: 'calc(var(--base) * 0.75)',
}
const heading: React.CSSProperties = { margin: '0 0 calc(var(--base) * 0.5)', fontSize: 16 }
const list: React.CSSProperties = { margin: 0, paddingLeft: 18 }

const labelOf = (doc: Record<string, unknown>, field: string) =>
  String(doc[field] ?? doc.id).slice(0, 80)

type Job = { id: number | string; input?: unknown; waitUntil?: string | null }

/** A scheduled publish, named by its document's title and linked to it. */
async function scheduledItem(payload: Payload, job: Job) {
  const input = job.input as {
    type?: string
    doc?: { relationTo?: string; value?: unknown }
  } | null
  const slug = input?.doc?.relationTo ?? ''
  const id = input?.doc?.value
  const reviewed = REVIEWED.find((entry) => entry.slug === slug)
  const doc =
    reviewed && (typeof id === 'number' || typeof id === 'string')
      ? await payload
          .findByID({ collection: reviewed.slug, id, depth: 0, draft: true })
          .catch(() => null)
      : null
  return {
    id: job.id,
    slug,
    unpublish: input?.type === 'unpublish',
    label: doc && reviewed ? labelOf(doc as never, reviewed.title) : `#${String(id ?? '?')}`,
    href: doc ? `/admin/collections/${slug}/${String(id)}` : null,
    at: job.waitUntil ?? null,
  }
}

function TallyList({ title, rows }: { title: string; rows: Tally }) {
  return (
    <div>
      <h3 style={{ ...heading, fontSize: 13 }}>{title}</h3>
      {rows.length ? (
        <ul style={{ ...list, paddingLeft: 0, listStyle: 'none' }}>
          {rows.map(({ label, count }) => (
            <li key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span>{label}</span>
              <span>{count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>None yet.</p>
      )}
    </div>
  )
}

export async function Dashboard({ payload, user }: Props) {
  if (!user) return null
  const pendingWhere: Where = { reviewStatus: { equals: 'pending' } }

  const sales = hasRole(user, 'superAdmin', 'sales')
  const [pending, scheduled, leads, report] = await Promise.all([
    Promise.all([
      ...REVIEWED.map(async ({ slug, title }) => {
        const { docs } = await payload.find({
          collection: slug,
          draft: true,
          where: pendingWhere,
          limit: 10,
          depth: 0,
          overrideAccess: false,
          user,
        })
        return docs.map((doc) => ({
          key: `${slug}-${doc.id}`,
          kind: slug as string,
          label: labelOf(doc as never, title),
          href: `/admin/collections/${slug}/${doc.id}`,
        }))
      }),
      ...REVIEWED_GLOBALS.map(async (slug) => {
        const doc = (await payload
          .findGlobal({ slug, draft: true, depth: 0, overrideAccess: false, user })
          .catch(() => null)) as { reviewStatus?: string } | null
        if (doc?.reviewStatus !== 'pending') return []
        const global = payload.config.globals.find((g) => g.slug === slug)
        const label = typeof global?.label === 'string' ? global.label : slug
        return [{ key: slug, kind: 'site-wide', label, href: `/admin/globals/${slug}` }]
      }),
    ]).then((groups) => groups.flat()),
    canPublish(user)
      ? payload
          .find({
            collection: 'payload-jobs',
            where: {
              and: [
                { taskSlug: { equals: 'schedulePublish' } },
                { completedAt: { exists: false } },
              ],
            },
            sort: 'waitUntil',
            limit: 10,
            depth: 0,
          })
          .then(({ docs }) => Promise.all(docs.map((job) => scheduledItem(payload, job))))
      : Promise.resolve([]),
    sales
      ? payload
          .find({ collection: 'leads', sort: '-createdAt', limit: 5, depth: 1 })
          .then(({ docs }) => docs)
      : Promise.resolve([]),
    sales ? leadsReport(payload, user) : Promise.resolve(null),
  ])

  return (
    // The dashboard's to-do list, between the welcome and the map of the admin (ADR-0023).
    <section id="work-queue" data-tour="work-queue" aria-labelledby="work-queue-title">
      <h2 id="work-queue-title" className="sila-section-title">
        Your to-do list
      </h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 'var(--base)',
          marginBottom: 'calc(var(--base) * 1.5)',
        }}
      >
        <section style={box}>
          <h2 style={heading}>Waiting for review ({pending.length})</h2>
          {pending.length ? (
            <ul style={list}>
              {pending.map((item) => (
                <li key={item.key}>
                  <a href={item.href}>{item.label}</a> ({item.kind})
                </li>
              ))}
            </ul>
          ) : (
            <p>Nothing to review.</p>
          )}
        </section>

        {canPublish(user) ? (
          <section style={box}>
            <h2 style={heading}>Scheduled to publish ({scheduled.length})</h2>
            {scheduled.length ? (
              <ul style={list}>
                {scheduled.map((item) => (
                  <li key={item.id}>
                    {item.unpublish ? 'Unpublish' : 'Publish'}{' '}
                    {item.href ? <a href={item.href}>{item.label}</a> : item.label} ({item.slug}),{' '}
                    {item.at ? whenInIndia(item.at) : 'soon'}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Nothing scheduled.</p>
            )}
          </section>
        ) : null}

        {report ? (
          <section style={box}>
            <h2 style={heading}>
              Leads, last {report.days} days ({report.total})
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--base)' }}>
              {/* By project where the leads name one (this site's enquiries), else by division. */}
              {report.byProject.some((row) => row.label !== 'No project') ? (
                <TallyList title="By project" rows={report.byProject} />
              ) : (
                <TallyList title="By division" rows={report.byDivision} />
              )}
              <TallyList title="By source" rows={report.bySource} />
            </div>
          </section>
        ) : null}

        {sales ? (
          <section style={box}>
            <h2 style={heading}>Recent leads</h2>
            {leads.length ? (
              <ul style={list}>
                {leads.map((lead) => (
                  <li key={lead.id}>
                    <a href={`/admin/collections/leads/${lead.id}`}>{lead.company || lead.name}</a>{' '}
                    · {lead.status}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No leads yet.</p>
            )}
          </section>
        ) : null}
      </div>
    </section>
  )
}
