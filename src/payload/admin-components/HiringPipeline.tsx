import type { Payload } from 'payload'

/**
 * The hiring pipeline above the applications list (M9, BLUEPRINT §8.2): a column per stage,
 * new → screening → interview → offer → hired or rejected, with its count and latest applicants.
 * A stage's heading filters the list; the list's bulk edit moves many applicants at once. Only HR
 * and super admins reach this list (the collection's access).
 */
const STAGES = ['new', 'screening', 'interview', 'offer', 'hired', 'rejected'] as const
const SHOWN = 4

const LIST = '/admin/collections/applications'

const titleOf = (job: unknown) =>
  job && typeof job === 'object' ? ((job as { title?: string }).title ?? '') : ''

export async function HiringPipeline({ payload }: { payload: Payload }) {
  const stages = await Promise.all(
    STAGES.map(async (status) => {
      const { docs, totalDocs } = await payload.find({
        collection: 'applications',
        where: { status: { equals: status } },
        sort: '-createdAt',
        limit: SHOWN,
        depth: 1,
        select: { name: true, job: true },
        populate: { jobs: { title: true } },
        overrideAccess: true,
      })
      return { status, total: totalDocs, docs }
    }),
  )

  return (
    <section
      aria-label="Hiring pipeline"
      // The tour points at it (ADR-0023).
      data-tour="hiring-pipeline"
      style={{ marginBottom: 'var(--base)' }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 'calc(var(--base) * 0.5)',
        }}
      >
        {stages.map(({ status, total, docs }) => (
          <div
            key={status}
            style={{
              border: '1px solid var(--theme-elevation-150)',
              padding: 'calc(var(--base) * 0.5)',
              minWidth: 0,
            }}
          >
            <a
              href={`${LIST}?where[status][equals]=${status}`}
              style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}
            >
              <span>{status[0]!.toUpperCase() + status.slice(1)}</span>
              <span>{total}</span>
            </a>
            <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, fontSize: 13 }}>
              {docs.map((doc) => (
                <li key={doc.id} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <a href={`${LIST}/${doc.id}`}>{doc.name}</a>
                  {titleOf(doc.job) ? (
                    <span style={{ color: 'var(--theme-elevation-500)' }}>
                      {' '}
                      · {titleOf(doc.job)}
                    </span>
                  ) : null}
                </li>
              ))}
              {total > SHOWN ? <li>and {total - SHOWN} more</li> : null}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
