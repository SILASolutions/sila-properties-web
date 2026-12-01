import { foundersSeed } from '@/blocks/Founders/seed'
import { leadersSliderSeed } from '@/blocks/LeadersSlider/seed'
import { partnersGridSeed } from '@/blocks/PartnersGrid/seed'
import type { PageHeroBlock, SplitBlock } from '@/payload-types'

import { enquiry, type PageSeed } from './parts'

const hero: PageHeroBlock = {
  blockType: 'pageHero',
  crumb: 'People',
  label: 'People',
  title: 'GLOBAL EXPERIENCE,\nMUMBAI ROOTS',
  line: true,
  section: { theme: 'limestone', spacingTop: 'none', spacingBottom: '160' },
}

const workWithUs: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Work with us',
    title: 'BUILD WITH SILA',
    lede: 'We welcome conversations with landowners, architects, consultants and investors who share our long view.',
    cta: { label: 'Start a conversation', type: 'external', url: '/contact', style: 'outline' },
  },
  pictures: 'none',
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}

/**
 * People (reference/v7 d-people-1…2): the hero, the founders, the Properties team, the partners,
 * work with us and the enquiry form.
 */
export const peoplePage: PageSeed = {
  slug: 'people',
  title: 'People',
  description:
    'The founders and the Properties team behind every SILA address, and the partners we build with.',
  sideways: false,
  layout: [hero, foundersSeed, leadersSliderSeed, partnersGridSeed, workWithUs, enquiry()],
}
