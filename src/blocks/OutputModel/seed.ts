import type { OutputModelBlock } from '@/payload-types'

/** Approach, the contract model (the items below it are an ItemGrid). */
export const outputModelSeed: OutputModelBlock = {
  blockType: 'outputModel',
  header: {
    layout: 'split',
    label: 'Our contract model',
    title: 'ACCOUNTABILITY, BUILT IN.',
    compactTitle: true,
    lede: 'SILA operates on a management fee-linked, SLA and KPI-driven output model. This approach aligns incentives to maintain high service quality through strict scorecards, while driving costs down.',
  },
  label: 'The output model',
  first: 'Management fee',
  second: 'Agreed SLAs and KPIs',
  outcome: 'A scorecard you can see',
  section: { spacingTop: '150', spacingBottom: 'none' },
}
