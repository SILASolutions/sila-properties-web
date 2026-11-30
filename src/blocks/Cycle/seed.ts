import type { CycleBlock } from '@/payload-types'

/** Approach, operator intelligence: monitor, benchmark, act. */
export const cycleSeed: CycleBlock = {
  blockType: 'cycle',
  header: {
    layout: 'split',
    label: 'Operator intelligence',
    title: 'TECHNOLOGY AND EXPERTISE, WORKING FOR YOU.',
    compactTitle: true,
    lede: 'Every site we manage generates a continuous record of how real estate performs: energy use, maintenance cycles, service requests, equipment health and vendor performance. Across every major asset class, this becomes operator intelligence.',
    body: 'It allows us to benchmark each site against comparable assets, identify savings without compromising service, and advise developers at design stage on what will make a building easier and more economical to operate.',
  },
  steps: [
    { title: 'Monitor', text: 'Real-time data from every site, so issues are identified early.' },
    {
      title: 'Benchmark',
      text: 'Comparisons across asset classes and cities, so every decision is evidence-led.',
    },
    { title: 'Act', text: 'Teams on the ground who turn insight into action without delay.' },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
