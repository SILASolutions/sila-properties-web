import type { CareersApplyBlock } from '@/payload-types'

/**
 * The open application, /send-your-cv (M7): the page Send your CV leads to from the open roles
 * (reference/v7 d-careers-1). Its line is the design's own, from the open roles' panel.
 */
export const careersApplySeed: CareersApplyBlock = {
  blockType: 'careersApply',
  label: 'Careers',
  title: 'SEND US\nYOUR CV',
  body: 'Send us your CV and we will be in touch when a suitable role opens.',
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '160' },
}
