import type { JobsListBlock } from '@/payload-types'

/** Careers, "Open roles" (reference/v7 d-careers-1): the roles, or the panel when there are none. */
export const jobsListSeed: JobsListBlock = {
  blockType: 'jobsList',
  header: { layout: 'stacked', title: 'OPEN ROLES', sub: 'Current opportunities' },
  limit: 10,
  emptyText:
    'There are no open roles right now. Send us your CV and we will be in touch when a suitable role opens.',
  emptyCta: { label: 'Send your CV', type: 'external', url: '/send-your-cv', style: 'outline' },
  moreText:
    'Looking for a role in facility management or business services? Explore careers across SILA Group.',
  moreCta: {
    label: 'SILA Group careers',
    type: 'external',
    url: 'https://www.silagroup.co.in/careers',
    style: 'outline',
  },
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: '160' },
}
