import type { Stat } from '@/payload-types'

/**
 * Every figure the SILA Properties design shows (reference/v7: Home's "At a glance" and About's
 * "SILA Group"). Keys are what copy uses in `{{stat:key}}` tokens. They're the design's figures:
 * the owner confirms each before launch (ADR-0001 lists the ones the design itself disagrees on).
 */
type StatSeed = Pick<Stat, 'key' | 'value' | 'label' | 'group' | 'countable' | 'sourceNote'>

export const STATS: StatSeed[] = [
  {
    key: 'gdv',
    value: '₹3,000 Cr',
    label: 'Gross development value',
    group: 'Scale',
    countable: true,
  },
  {
    key: 'area',
    value: '1.5m+ sq. ft.',
    label: 'Area under development',
    group: 'Scale',
    countable: true,
    sourceNote: 'The design shows 1.5m+ on desktop and 1M+ on mobile: to confirm.',
  },
  {
    key: 'projects',
    value: '6',
    label: 'Projects in Mumbai and Alibaug',
    group: 'Scale',
    countable: true,
  },
  {
    key: 'group-sqft',
    value: '450M+ sq. ft.',
    label: 'Real estate under management',
    group: 'Scale',
    countable: true,
  },
  {
    key: 'group-cities',
    value: '650+',
    label: 'Cities across India',
    group: 'Scale',
    countable: true,
    sourceNote: 'Careers in the design says 125+ cities: to confirm.',
  },
  {
    key: 'group-professionals',
    value: '60,000+',
    label: 'Skilled professionals',
    group: 'People',
    countable: true,
  },
  {
    key: 'group-deals',
    value: '₹25,000 Cr',
    label: 'Deals advised and monitored',
    group: 'Expertise',
    countable: true,
  },
]

let id = 0
/** A Stat document for fixtures. */
export function statDoc(key: string): Stat {
  const seed = STATS.find((s) => s.key === key)
  if (!seed) throw new Error(`No stat "${key}" in src/seed/stats.ts`)
  id += 1
  return {
    id,
    ...seed,
    updatedAt: '2026-11-30T00:00:00.000Z',
    createdAt: '2026-11-30T00:00:00.000Z',
  }
}

/** Every stat's value by key, as getStatValues returns them. */
export const STAT_VALUES: Record<string, string> = Object.fromEntries(
  STATS.map((s) => [s.key, s.value]),
)
