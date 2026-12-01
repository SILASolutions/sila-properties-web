import type { JobsListBlock } from '@/payload-types'

/** Careers, "Open roles" (reference/v7 d-careers-1). */
export const jobsListSeed: JobsListBlock = {
  blockType: 'jobsList',
  header: { layout: 'stacked', label: 'Current opportunities', title: 'OPEN ROLES.' },
  limit: 10,
  emptyText:
    'There are no open roles right now. Send us your CV and we will be in touch when a suitable role opens.',
  section: { spacingTop: '160', spacingBottom: '160' },
}
