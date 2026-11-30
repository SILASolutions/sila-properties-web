import type { CareersApplyBlock } from '@/payload-types'

/** Careers: the open application, for roles not listed. */
export const careersApplySeed: CareersApplyBlock = {
  blockType: 'careersApply',
  label: 'Open application',
  title: 'DON’T SEE YOUR ROLE?',
  body: 'Send us your CV all the same. We keep strong profiles in mind for the roles that open next.',
  section: { theme: 'navy', spacingTop: '150', spacingBottom: '150' },
}
