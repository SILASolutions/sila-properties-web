import { cycleSeed } from '@/blocks/Cycle/seed'
import { itemGridSeed } from '@/blocks/ItemGrid/seed'
import { outputModelSeed } from '@/blocks/OutputModel/seed'
import { rowListSeed } from '@/blocks/RowList/seed'
import type { RowListBlock } from '@/payload-types'

import { enquiry, hero, type PageSeed, PROPOSAL, spaced } from './parts'

/** "Our technology": what technology does in each division, on ink. */
const technology: RowListBlock = {
  ...rowListSeed,
  header: {
    layout: 'split',
    label: 'Our technology',
    title: 'PERFORMANCE, ASSURED.',
    compactTitle: true,
    lede: 'Technology creates value when it helps people make better operational decisions. At SILA, digital tools support service execution, compliance visibility, equipment monitoring and performance reporting.',
    body: 'Our approach is practical: apply technology where it can improve reliability, safety, efficiency or the client experience.',
  },
  aside: 'none',
  rows: [
    [
      'Across Integrated Facility Management',
      'Digital checklists, maintenance records, compliance tracking and operational reporting help teams manage work and give clients clearer visibility into site performance.',
    ],
    [
      'Across Material Handling Equipment Solutions',
      'IoT-enabled equipment supports utilisation monitoring, fault identification, maintenance planning and safety oversight.',
    ],
    [
      'Across Food Services',
      'Digital ordering and cashless payments speed up service and give better visibility into service demand.',
    ],
    [
      'Across Connected Buildings',
      'Building data and connected systems can support more informed decisions on energy, equipment performance and maintenance priorities.',
    ],
  ].map(([title, text]) => ({ title, text })),
  section: { theme: 'ink', spacingTop: '150', spacingBottom: '150' },
}

/** Approach: operator intelligence, technology and the contract model. */
export const approachPage: PageSeed = {
  slug: 'approach',
  title: 'Approach',
  description:
    'Operator intelligence, practical technology and a fee-linked, SLA and KPI-driven output model that keeps quality up and costs down.',
  layout: [
    hero({
      label: 'Approach',
      sub: 'Expertise, technology and accountability at work.',
      title: 'THE SILA WAY.',
      pattern: '2',
    }),
    // The technology band sits 150 frame px below (24 on phones).
    spaced(cycleSeed, { bottom: [150, 24] }),
    technology,
    outputModelSeed,
    // 96 frame px under the model, plus the reference grid's 21 row gap on desktop; then the band
    // (`.pb + .band` on phones).
    spaced(itemGridSeed, { top: [117, 96], bottom: [150, 24] }),
    enquiry({ body: PROPOSAL, buttonLabel: 'Request a Proposal' }),
  ],
}
