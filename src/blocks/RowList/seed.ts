import type { RowListBlock } from '@/payload-types'

/** Advisory: landowner and developer services, under a full-width title. */
export const rowListSeed: RowListBlock = {
  blockType: 'rowList',
  header: {
    layout: 'stacked',
    label: 'Services',
    title: 'LANDOWNER & DEVELOPER SERVICES.',
    wideTitle: true,
  },
  aside: 'none',
  rows: [
    [
      'Technical Due Diligence',
      'Technical, operational and physical assessments to verify an asset’s compliance, condition and investment readiness.',
    ],
    [
      'Investment Risk Monitoring',
      'Ongoing monitoring of project approvals, timelines, costs and quality to identify risks and safeguard investments.',
    ],
    [
      'Last Mile Audits',
      'Final-stage assessments to ensure assets are ready for occupation, commissioning and handover.',
    ],
    [
      'Asset Upgradation Services',
      'Recommendations to enhance building systems, energy efficiency, operational performance and overall asset value.',
    ],
    [
      'FM360',
      'A design-stage review that ensures a project’s design, infrastructure and systems are efficient, sustainable and ready to operate. An AI-powered IFM consulting service that leverages SILA’s nationwide portfolio to improve building design.',
    ],
    [
      'Strategic Consulting',
      'Strategic advice to support real estate decision-making, optimise asset performance and unlock long-term value.',
    ],
    [
      'Digital Certification',
      'Support in achieving recognised digital building certifications, including the WiredScore certification for digital connectivity and infrastructure.',
    ],
  ].map(([title, text]) => ({ title, text })),
  section: { spacingTop: '150', spacingBottom: '150' },
}

/** Equipment: why SILA MHE, with the 4M model beside the title. */
export const rowListModelSeed: RowListBlock = {
  blockType: 'rowList',
  header: { layout: 'stacked', label: 'Why SILA MHE', title: 'WHY SILA MHE.' },
  aside: 'model4m',
  model: {
    label: 'The 4M Model',
    cells: [
      { word: 'Machine', text: 'Advanced equipment fleet' },
      { word: 'Man', text: 'Skilled operator workforce' },
      { word: 'Maintenance', text: 'Proactive service support' },
      { word: 'Method', text: 'Process-led excellence' },
    ],
  },
  rows: [
    [
      'The 4M Model',
      'Machine, Man, Maintenance and Method: an advanced equipment fleet, a skilled operator workforce, proactive service support and process-led excellence.',
    ],
    [
      'Skilled Workforce',
      '{{stat:mhe-operators}} trained and certified machinery operators, with the capacity to handle large-scale, multi-location operations.',
    ],
    [
      'Equipment Range',
      'Electric forklifts up to 15 tonnes, reach trucks with lift heights up to 15 metres, battery-operated pallet trucks and industry-specific equipment.',
    ],
    [
      'Rental Advantage',
      'CapEx converted to OpEx, with full maintenance included and flexible contract terms.',
    ],
  ].map(([title, text]) => ({ title, text })),
  section: { spacingTop: '150', spacingBottom: '150' },
}

/** Food: how we serve, one row with the price scale. */
export const rowListPriceSeed: RowListBlock = {
  blockType: 'rowList',
  header: { layout: 'stacked', label: 'How we serve', title: 'HOW WE SERVE.' },
  aside: 'none',
  rows: [
    {
      title: 'Service Models',
      text: 'On-site kitchens, cloud kitchens, corporate catering, cafés and food courts.',
    },
    {
      title: 'Brands and Pricing',
      text: 'In-house, partner and pop-up brands, with meals from {{stat:meal-from}} to {{stat:meal-to}}.',
      attachment: 'priceScale',
      from: '{{stat:meal-from}}',
      to: '{{stat:meal-to}}',
    },
    {
      title: 'Value-Added Services',
      text: 'Takeaway meals, meal carts, vending, and cloud-based ordering and payments.',
    },
    {
      title: 'Food Safety',
      text: 'FSSAI-compliant kitchens, daily sanitisation and regular food safety audits.',
    },
  ],
  section: { spacingTop: '150', spacingBottom: '150' },
}
