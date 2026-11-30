import type { StepPathBlock } from '@/payload-types'

/** People: from selection to site, the four-day induction highlighted. */
export const stepPathSeed: StepPathBlock = {
  blockType: 'stepPath',
  header: {
    layout: 'split',
    label: 'Our people',
    title: 'OUR PEOPLE ARE CENTRAL TO OUR SERVICE.',
    compactTitle: true,
    lede: 'Our workforce is employed in-house, carefully selected and continuously trained to deliver consistent, high-quality service on every site.',
  },
  label: 'From selection to site',
  stepLabel: 'Step {n}',
  highlight: 3,
  steps: [
    'Psychometric assessment',
    'Background verification',
    'Four-day induction',
    'Site-specific training',
    'Certification and deployment',
  ].map((text) => ({ text })),
  section: { spacingTop: '150', spacingBottom: 'none' },
}
