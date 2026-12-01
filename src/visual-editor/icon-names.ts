/**
 * The SILA Properties icon set: the brand's 24 filled icons (the sila-properties-brand skill's
 * assets/icons), in public/admin-icons as supplied. The brand allows no other icons, so where
 * none fits the admin uses words instead.
 */
export const ICON_NAMES = [
  'architecture',
  'area-space',
  'book-a-visit',
  'business-centre',
  'commercial',
  'concept',
  'connectivity',
  'customer-profile',
  'enquire',
  'handover',
  'highlights',
  'interiors',
  'location',
  'milestones',
  'new-launches',
  'parking',
  'project-film',
  'project-timeline',
  'residences',
  'signage',
  'specifications',
  'views',
  'virtual-tour',
  'wellness',
] as const

export type IconName = (typeof ICON_NAMES)[number]
