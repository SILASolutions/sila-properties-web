import type { CareersApplyBlock } from '@/payload-types'

/** Careers (reference/v7 d-careers-1): the open application, when no role is open. */
export const careersApplySeed: CareersApplyBlock = {
  blockType: 'careersApply',
  label: 'Current opportunities',
  title: 'SEND US YOUR CV.',
  body: 'There are no open roles right now. Send us your CV and we will be in touch when a suitable role opens.',
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '160' },
}
