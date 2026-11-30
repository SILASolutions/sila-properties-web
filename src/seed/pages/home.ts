import { homeHeroSeed } from '@/blocks/HomeHero/seed'
import { projectsShowcaseSeed } from '@/blocks/ProjectsShowcase/seed'
import { quoteBandSeed } from '@/blocks/QuoteBand/seed'
import { statementSeed } from '@/blocks/Statement/seed'
import type { FigureGridBlock, SplitBlock } from '@/payload-types'
import { refImage } from '@/seed/images'
import { statDoc } from '@/seed/stats'

import { enquiry, type PageSeed } from './parts'

/** Home, "At a glance": the development arm's figures, and the year it began. */
const figures: FigureGridBlock = {
  blockType: 'figureGrid',
  header: { layout: 'stacked', label: 'At a glance' },
  columns: 4,
  size: 'f96',
  smallOnPhones: true,
  pattern: 'none',
  items: [
    { stat: statDoc('gdv') },
    { stat: statDoc('area') },
    { stat: statDoc('projects') },
    // A year stays plain text (CLAUDE.md content rule 2).
    { value: '2019', label: 'Development business launched' },
  ],
  section: { theme: 'burgundy', spacingTop: '120', spacingBottom: '120' },
}

const featured: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Featured addresses',
    title: 'SIX ADDRESSES,\nSIX STORIES.',
    lede: 'Three city residences, two Alibaug retreats and one Grade A office tower.',
    cta: { label: 'All projects', type: 'external', url: '/portfolio', style: 'outline' },
  },
  pictures: 'none',
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '120' },
}

const difference: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'The SILA difference',
    title: 'DESIGNED BY THOSE\nWHO MANAGE\nBUILDINGS',
    lede: 'Our facility teams sit at the design table from the first drawing, so every SILA project works for decades after handover.',
    cta: { label: 'See how we build', type: 'external', url: '/about', style: 'outline' },
  },
  pictures: 'wide',
  images: [
    {
      image: refImage(
        'gallery-30-little-gibbs-4',
        'A roof terrace at dusk at 30 Little Gibbs: artist’s impression',
      ),
      height: 620,
    },
  ],
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}

/**
 * Home (reference/v7 d-home-1…4): the hero, the figures at a glance, the introduction, the
 * featured addresses, the four project panels, the SILA difference, the founder's words and
 * the enquiry form.
 */
export const homePage: PageSeed = {
  slug: 'home',
  title: 'Home',
  metaTitle: 'Further Together',
  description:
    'Residences, retreats and workplaces from South Mumbai to Alibaug, designed to stay ahead of their time.',
  sideways: false,
  layout: [
    homeHeroSeed,
    figures,
    statementSeed,
    featured,
    projectsShowcaseSeed,
    difference,
    quoteBandSeed,
    enquiry(),
  ],
}
