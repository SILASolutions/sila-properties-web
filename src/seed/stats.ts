import type { Stat } from '@/payload-types'

/**
 * Every figure on the reference site (M6 seeds them into Stats). Keys are what copy uses in
 * `{{stat:key}}` tokens; the `-words` variants spell a figure out inside a sentence.
 */
type StatSeed = Pick<Stat, 'key' | 'value' | 'label' | 'group' | 'countable' | 'sourceNote'>

export const STATS: StatSeed[] = [
  {
    key: 'sqft',
    value: '450M+',
    label: 'Sq. Ft. Under Management',
    group: 'Scale',
    countable: true,
  },
  {
    key: 'sqft-words',
    value: '450 million',
    label: 'Sq. ft. under management (in a sentence)',
    group: 'Scale',
    countable: false,
  },
  { key: 'cities', value: '650+', label: 'Cities', group: 'Scale', countable: true },
  { key: 'sites', value: '9,217', label: 'Sites', group: 'Scale', countable: true },
  {
    key: 'professionals',
    value: '60,000+',
    label: 'Dedicated Professionals',
    group: 'People',
    countable: true,
  },
  {
    key: 'technical-staff',
    value: '12,000+',
    label: 'Skilled Technical Staff',
    group: 'People',
    countable: true,
  },
  {
    key: 'mhe-operators',
    value: '1,000+',
    label: 'Trained MHE Operators',
    group: 'People',
    countable: true,
  },
  { key: 'clients', value: '1,100+', label: 'Clients', group: 'Trust', countable: true },
  { key: 'retention', value: '95%', label: 'Contract Retention', group: 'Trust', countable: true },
  { key: 'years', value: '16+', label: 'Years', group: 'Trust', countable: true },
  {
    key: 'deals-advised',
    value: 'INR 25,000 Cr+',
    label: 'Deals Advised',
    group: 'Expertise',
    countable: true,
  },
  {
    key: 'deals-advised-words',
    value: '₹25,000 crore',
    label: 'Deals advised (in a sentence)',
    group: 'Expertise',
    countable: false,
  },
  {
    key: 'meals',
    value: '4M+',
    label: 'Meals Served Monthly',
    group: 'Expertise',
    countable: true,
  },
  { key: 'ffs-years', value: '19', label: 'Years of Experience', group: 'Other', countable: true },
  { key: 'ffs-locations', value: '350+', label: 'Locations', group: 'Other', countable: true },
  { key: 'ffs-states', value: '20+', label: 'States', group: 'Other', countable: true },
  {
    key: 'ffs-professionals',
    value: '1,800+',
    label: 'Professionals',
    group: 'Other',
    countable: true,
  },
  { key: 'ffs-clients', value: '60+', label: 'Clients Served', group: 'Other', countable: true },
  {
    key: 'ffs-sqft',
    value: '80M+',
    label: 'Sq. Ft Under Management',
    group: 'Other',
    countable: true,
    sourceNote: 'verify',
  },
  {
    key: 'mhe-cost-reduction',
    value: '30 to 40%',
    label: 'Reduction in Operating Costs',
    group: 'Other',
    countable: false,
  },
  {
    key: 'mhe-productivity',
    value: '25%',
    label: 'Improved Productivity',
    group: 'Other',
    countable: true,
  },
  { key: 'mhe-uptime', value: '99%', label: 'Equipment Uptime', group: 'Other', countable: true },
  {
    key: 'foundation-children',
    value: '1,200+',
    label: 'Children supported',
    group: 'Other',
    countable: true,
  },
  {
    key: 'foundation-children-words',
    value: '1,200',
    label: 'Children supported (in a sentence)',
    group: 'Other',
    countable: false,
  },
  {
    key: 'foundation-students',
    value: '45+',
    label: 'Students at university',
    group: 'Other',
    countable: true,
  },
  {
    key: 'foundation-students-words',
    value: '45',
    label: 'Students at university (in a sentence)',
    group: 'Other',
    countable: false,
  },
  {
    key: 'meal-from',
    value: 'INR 50',
    label: 'Lowest meal price',
    group: 'Other',
    countable: false,
  },
  {
    key: 'meal-to',
    value: 'INR 1,000',
    label: 'Highest meal price',
    group: 'Other',
    countable: false,
  },
  {
    key: 'years-caps',
    value: 'SIXTEEN',
    label: 'Years of operation, spelled out in capitals (in a sentence)',
    group: 'Trust',
    countable: false,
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
    updatedAt: '2026-11-05T00:00:00.000Z',
    createdAt: '2026-11-05T00:00:00.000Z',
  }
}

/** Every stat's value by key, as getStatValues returns them. */
export const STAT_VALUES: Record<string, string> = Object.fromEntries(
  STATS.map((s) => [s.key, s.value]),
)
