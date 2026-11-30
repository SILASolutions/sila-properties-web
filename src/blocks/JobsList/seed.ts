import type { JobsListBlock } from '@/payload-types'

/** Careers page (M9). */
export const jobsListSeed: JobsListBlock = {
  blockType: 'jobsList',
  header: { layout: 'stacked', label: 'Careers', title: 'OPEN ROLES.' },
  limit: 10,
  emptyText: 'No openings right now. Send us a note through the contact form and choose Careers.',
  section: { spacingTop: '150', spacingBottom: '150' },
}
