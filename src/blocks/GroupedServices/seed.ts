import type { GroupedServicesBlock } from '@/payload-types'

const items = (...texts: string[]) => texts.map((text) => ({ text }))

/** Integrated Facility Management: twelve services in three groups. */
export const groupedServicesSeed: GroupedServicesBlock = {
  blockType: 'groupedServices',
  header: { layout: 'stacked', label: 'Services', title: 'OUR SERVICES.' },
  composition: true,
  summary: '{services} services, {groupsInWords} groups.',
  countLabel: '{count} services',
  groups: [
    {
      title: 'Soft Services',
      shortTitle: 'Soft',
      columns: 2,
      items: items(
        'Housekeeping',
        'Security & Safety Services',
        'Front Desk and Guest Relations',
        'Pest Control',
        'Horticulture',
        'Food, Pantry and Catering',
      ),
    },
    {
      title: 'Technical Services',
      shortTitle: 'Technical',
      columns: 1,
      items: items(
        'Mechanical, Electrical and Plumbing (MEP)',
        'Annual Maintenance Contracts (AMC)',
        'Energy Management',
      ),
    },
    {
      title: 'Industrial & Infrastructure',
      shortTitle: 'Industrial',
      columns: 1,
      items: items(
        'Environmental Health & Safety',
        'Material Handling Equipment (MHE) Rental/Leasing',
        'Transport Services',
      ),
    },
  ],
  section: { spacingTop: '150', spacingBottom: '150' },
}
