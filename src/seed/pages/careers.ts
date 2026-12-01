import { careersApplySeed } from '@/blocks/CareersApply/seed'
import { jobsListSeed } from '@/blocks/JobsList/seed'
import type { ItemGridBlock, PageHeroBlock, SplitBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

import { enquiry, type PageSeed } from './parts'

const hero: PageHeroBlock = {
  blockType: 'pageHero',
  crumb: 'Careers',
  label: 'Careers',
  title: 'BUILD WHAT\nLASTS',
  sub: 'Careers at SILA Properties',
  lede: 'We measure our work by how well a building serves people long after it opens. If that’s how you think too, we’d like to hear from you.',
  ctas: [
    { cta: { label: 'View open roles', type: 'external', url: '#open-roles', style: 'outline' } },
    { cta: { label: 'Send your CV', type: 'external', url: '/send-your-cv', style: 'link' } },
  ],
  image: refImage(
    'gallery-30-little-gibbs-4',
    'A roof terrace at dusk at 30 Little Gibbs: artist’s impression',
  ),
  imageHeight: 558,
  section: { theme: 'limestone', spacingTop: 'none', spacingBottom: '120' },
}

const why: ItemGridBlock = {
  blockType: 'itemGrid',
  header: { layout: 'split', title: 'WHY SILA', sub: 'Three reasons to join us' },
  columns: 3,
  photos: false,
  items: [
    {
      title: 'See the whole life of a building',
      text: 'Work alongside the Group’s operating teams, who bring sixteen years of facility experience into every design decision.',
    },
    {
      title: 'Work with leading partners',
      text: 'Collaborate from the first sketch with architects, designers and engineers from India and around the world.',
    },
    {
      title: 'Grow with a national platform',
      // The design's "125+ cities" disagrees with its "650+" elsewhere (ADR-0001): left out.
      text: 'Join a Group that manages more than 450 million sq ft of real estate across the country.',
    },
  ],
  section: { theme: 'ivory', spacingTop: '120', spacingBottom: '120' },
}

const howWeWork: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    title: 'HOW WE WORK',
    sub: 'Right conduct, in practice',
    body: 'Our name comes from Śīla, meaning right conduct. Three values guide how we work with each other and with everyone we build for: proactiveness, honesty and relationships.',
    cta: { label: 'Read about our values', type: 'external', url: '/about', style: 'outline' },
  },
  pictures: 'none',
  section: { theme: 'burgundy', spacingTop: '120', spacingBottom: '120' },
}

/**
 * Careers (reference/v7 d-careers-1…2): the hero, why SILA, how we work, the open roles and the
 * enquiry form. Sending a CV has its own page (not drawn: the application form, from the
 * design's parts).
 */
export const careersPage: PageSeed = {
  slug: 'careers',
  title: 'Careers',
  description:
    'We measure our work by how well a building serves people long after it opens. If that’s how you think too, we’d like to hear from you.',
  sideways: false,
  layout: [
    hero,
    why,
    howWeWork,
    { ...jobsListSeed, section: { ...jobsListSeed.section, anchor: 'open-roles' } },
    enquiry(),
  ],
}

/** Send your CV: the open application (not drawn; built from the design's parts). */
export const sendCvPage: PageSeed = {
  slug: 'send-your-cv',
  title: 'Send your CV',
  description:
    'There are no open roles right now. Send us your CV and we will be in touch when a suitable role opens.',
  sideways: false,
  layout: [
    {
      blockType: 'pageHero',
      crumb: 'Send your CV',
      label: 'Careers',
      title: 'SEND US\nYOUR CV',
      sub: 'Careers at SILA Properties',
      section: { theme: 'limestone', spacingTop: 'none', spacingBottom: 'none' },
    },
    careersApplySeed,
  ],
}
