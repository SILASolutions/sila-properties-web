import { enquiryBandSeed } from '@/blocks/EnquiryBand/seed'
import { featureFM360Seed } from '@/blocks/FeatureFM360/seed'
import { figureGridSeed, figureMetersSeed } from '@/blocks/FigureGrid/seed'
import { groupedServicesSeed } from '@/blocks/GroupedServices/seed'
import { heroDivisionSeed } from '@/blocks/HeroField/seed'
import { introOptionsSeed, introSeed } from '@/blocks/Intro/seed'
import { numberedListLargeSeed } from '@/blocks/NumberedList/seed'
import { rowListModelSeed, rowListPriceSeed, rowListSeed } from '@/blocks/RowList/seed'
import { serviceRowsSeed } from '@/blocks/ServiceRows/seed'
import { tileImageSeed } from '@/blocks/TileImage/seed'

import { divisionBySlug } from '../divisions'
import { beforeBand, caseStudies, enquiry, hero, intro, type PageSeed, spaced, tile } from './parts'

/** Services: a row per division. */
export const servicesPage: PageSeed = {
  slug: 'services',
  title: 'Services',
  description:
    'Four specialist divisions covering the full life of an asset, from design review and due diligence to daily operation, equipment and food services.',
  layout: [
    hero({
      label: 'Services',
      sub: 'From advisory to operations.',
      title: 'FOUR WAYS FORWARD.',
      pattern: '2',
    }),
    beforeBand(serviceRowsSeed),
    enquiry(),
  ],
}

/** Integrated Facility Management. */
export const facilitiesPage: PageSeed = {
  slug: 'facilities',
  parent: 'services',
  title: 'Integrated Facility Management',
  description:
    'Housekeeping, security, technical and industrial services, delivered in-house by trained teams across India.',
  layout: [
    heroDivisionSeed,
    tileImageSeed,
    intro(
      'Facility Management is where SILA began and remains at the core of our business.',
      'From commercial campuses to residential communities, we combine technology, trained personnel and process-driven systems to deliver reliable, high-quality services at scale. With most services delivered in-house, we ensure seamless coordination, faster response times and consistent service standards across locations.',
    ),
    beforeBand(groupedServicesSeed),
    caseStudies('facilities'),
    enquiryBandSeed,
  ],
}

/** Real Estate Advisory, with FM360 (its anchor is #fm360). */
export const advisoryPage: PageSeed = {
  slug: 'advisory',
  parent: 'services',
  title: 'Real Estate Advisory',
  description:
    'Due diligence, investment risk monitoring, audits, FM360 and strategic consulting for investors, developers and landowners.',
  layout: [
    hero({
      label: 'Services · Advisory',
      sub: 'Grounded in performance.',
      title: 'SILA ADVISORY',
      pattern: '3',
      division: divisionBySlug('advisory'),
    }),
    tile('hd-advisory', 'A residential tower at dusk'),
    introSeed,
    featureFM360Seed,
    beforeBand(rowListSeed),
    caseStudies('advisory'),
    enquiry({
      title: 'Speak to our Advisory team about your next project or investment.',
      division: 'advisory',
      buttonLabel: 'Enquire Now',
    }),
  ],
}

/** Material Handling Equipment Solutions. */
export const equipmentPage: PageSeed = {
  slug: 'equipment',
  parent: 'services',
  title: 'Material Handling Equipment Solutions',
  description:
    'Equipment on a wet or dry lease, with trained operators and the 4M model behind every fleet.',
  layout: [
    hero({
      label: 'Services · Equipment',
      sub: 'Smarter operations. Better outcomes.',
      title: 'SILA MHE',
      pattern: '1',
      division: divisionBySlug('equipment'),
    }),
    tile('mhe-05', 'Forklift in a warehouse'),
    introOptionsSeed,
    rowListModelSeed,
    // The results band sits 150 frame px below (72 on phones).
    spaced(numberedListLargeSeed, { bottom: [150, 72] }),
    figureMetersSeed,
    caseStudies('equipment'),
    enquiry({
      title: 'Speak to our Equipment team about your fleet requirements.',
      division: 'equipment',
      buttonLabel: 'Request a Proposal',
    }),
  ],
}

/** FFS Food Services. */
export const foodPage: PageSeed = {
  slug: 'food',
  parent: 'services',
  title: 'FFS Food Services',
  description:
    'Industrial and institutional catering through on-site and cloud kitchens, with fresh, nutritious and safe meals for every client.',
  layout: [
    hero({
      label: 'Services · Food',
      sub: 'Nourishing every table.',
      title: 'FFS FOOD SERVICES',
      pattern: '2',
      division: divisionBySlug('food'),
    }),
    tile('hd-food', 'Cups and a jug in morning light'),
    // The numbers band sits 141 frame px below (66 on phones).
    spaced(
      intro(
        'FFS Food Services brings {{stat:ffs-years}} years of experience in industrial and institutional catering.',
        'Through a flexible model of on-site and cloud kitchens, FFS delivers fresh, nutritious and safe meals for every client, backed by rigorous quality checks and strong governance.',
      ),
      { bottom: [141, 66] },
    ),
    figureGridSeed,
    beforeBand(rowListPriceSeed),
    caseStudies('food'),
    enquiry({
      title: 'Speak to our Food Services team about your workplace or campus.',
      division: 'food',
      buttonLabel: 'Enquire Now',
    }),
  ],
}
