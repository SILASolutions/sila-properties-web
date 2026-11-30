import type { Division } from '@/payload-types'

import { refImage } from './images'

/**
 * The four divisions as the reference describes them (its `DIV` data, with the Food division
 * named "FFS Food Services" throughout, as M6 asks). Used by block seeds and the full seed.
 */
const stamp = { updatedAt: '2026-11-05T00:00:00.000Z', createdAt: '2026-11-05T00:00:00.000Z' }

export const DIVISIONS: Division[] = [
  {
    id: 1,
    name: 'Integrated Facility Management',
    shortName: 'Facilities',
    slug: 'facilities',
    mark: 'ifm',
    markLabel: 'SILA FM',
    cardLine:
      'Keeps buildings operational through engineering maintenance, workplace services, compliance support and day-to-day facility operations.',
    cardLinkLabel: 'Explore Integrated Facility Management',
    rowLine:
      'Keeps buildings operational through engineering maintenance, workplace services, compliance support and day-to-day facility operations.',
    rowLinkLabel: 'Explore Facility',
    cardImage: refImage('fg-card-ifm', 'Integrated Facility Management'),
    rowImage: refImage('fg-svc-ifm', 'Integrated Facility Management'),
    rowImageMobile: refImage('fm-13', 'Integrated Facility Management'),
    pattern: '0',
    order: 1,
    ...stamp,
  },
  {
    id: 2,
    name: 'Real Estate Advisory',
    shortName: 'Advisory',
    slug: 'advisory',
    mark: 'adv',
    markLabel: 'SILA Advisory',
    cardLine:
      'Partners with investors, developers and landowners to deliver data-driven real estate strategy and execution.',
    cardLinkLabel: 'Explore Real Estate Advisory',
    rowLine:
      'Partners with investors, developers and landowners to deliver data-driven real estate strategy and execution.',
    moreLines: [
      {
        text: 'Technical Advisory: Supports capital providers, investors, developers and landowners with technical due diligence, project monitoring, facility management consulting and asset-related advice.',
      },
      {
        text: 'FM360: FM360 provides strategic facilities consulting at the design stage, ensuring that every aspect of the project, from infrastructure and digital systems to operational design and user experience, is optimised for performance, longevity and long-term value.',
      },
    ],
    rowLinkLabel: 'Explore Advisory',
    cardImage: refImage('rea-03', 'Real Estate Advisory'),
    rowImage: refImage('rea-02', 'Real Estate Advisory'),
    pattern: '3',
    order: 2,
    ...stamp,
  },
  {
    id: 3,
    name: 'Material Handling Equipment Solutions',
    shortName: 'Equipment',
    slug: 'equipment',
    mark: 'mhe',
    markLabel: 'SILA MHE',
    cardLine:
      'Provides material handling equipment on rental, with fleet support and operating options tailored to the requirements of industrial and logistics environments.',
    cardLinkLabel: 'Explore Material Handling Equipment Solutions',
    rowLine:
      'Provides material handling equipment on rental, with fleet support and operating options tailored to the requirements of industrial and logistics environments. Together with its partner Nilkamal, SILA offers rental of a wide range of equipment to support warehouse, shopfloor and distribution needs.',
    rowLinkLabel: 'Explore Equipment Solutions',
    cardImage: refImage('mhe-03', 'Material Handling Equipment Solutions'),
    cardImageMobile: refImage('mhe-05', 'Material Handling Equipment Solutions'),
    rowImage: refImage('mhe-04', 'Material Handling Equipment Solutions'),
    pattern: '1',
    order: 3,
    ...stamp,
  },
  {
    id: 4,
    name: 'FFS Food Services',
    shortName: 'Food',
    slug: 'food',
    mark: 'ffs',
    markLabel: 'FFS Food Services, a SILA company',
    cardLine:
      'Delivers workplace, industrial and institutional food services, from menu planning and kitchen operations to food safety and service management.',
    cardLinkLabel: 'Explore Food Services',
    rowLine:
      'Delivers workplace, industrial and institutional food services, from menu planning and kitchen operations to food safety and service management.',
    rowLinkLabel: 'Explore Food Services',
    cardImage: refImage('fg-card-ffs', 'FFS Food Services'),
    cardImageMobile: refImage('fc-05', 'FFS Food Services'),
    rowImage: refImage('fg-svc-catering', 'FFS Food Services'),
    pattern: '2',
    order: 4,
    ...stamp,
  },
]

export const divisionBySlug = (slug: string) => DIVISIONS.find((d) => d.slug === slug)!
