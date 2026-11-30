/**
 * The SILA Solutions icon set (ADR-0025): the brand's 24 filled icons, in public/admin-icons as
 * supplied. The brand allows no other icons, so where none fits the admin uses words instead.
 */
export const ICON_NAMES = [
  'measure',
  'document',
  'vendors',
  'infrastructure',
  'presentation',
  'payments',
  'inventory',
  'vendor-shortlist',
  'delivery',
  'insights',
  'security',
  'footprint',
  'cctv',
  'customer-profile',
  'quality',
  '24x7-support',
  'showreel',
  'milestones',
  'monitoring',
  'healthcare',
  'location',
  'on-site',
  'events',
  'enquire',
] as const

export type IconName = (typeof ICON_NAMES)[number]
