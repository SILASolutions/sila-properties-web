import { pageHeroSeed } from '@/blocks/PageHero/seed'
import { statementsSeed } from '@/blocks/Statements/seed'
import { timelineSeed } from '@/blocks/Timeline/seed'
import type { FigureGridBlock, ItemGridBlock, SplitBlock } from '@/payload-types'
import { refImage } from '@/seed/images'
import { statDoc } from '@/seed/stats'

import { enquiry, type PageSeed } from './parts'

const story: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Our story',
    title: 'SIXTEEN YEARS\nIN THE MAKING',
    sub: 'The knowledge behind every address',
    lede: 'Most real estate is judged at launch. Its true test comes later, in how well it serves its residents and occupiers every day.',
    body: 'SILA has worked on that side of the equation since 2010, keeping offices, homes and campuses across India performing around the clock. It shows us what most developers overlook: where layouts fail, which materials endure and what occupiers value once the show flat has closed. In 2019, with the backing of Samara Capital, we launched SILA Properties to bring that view to the start of the process, before ground is broken.',
  },
  pictures: 'none',
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '160' },
}

const values: ItemGridBlock = {
  blockType: 'itemGrid',
  header: {
    layout: 'split',
    title: 'OUR VALUES',
    sub: 'The conduct behind the craft',
    lede: 'In Sanskrit and Pali, Śīla means right conduct: integrity in thought, word and deed. Our values put that principle into practice, guiding the partners we choose, the decisions we make and the care we give to everyone who trusts us.',
  },
  columns: 3,
  photos: false,
  items: [
    {
      title: 'Proactiveness',
      text: 'We anticipate. We study how people, places and markets are changing, and we make today’s decisions with tomorrow’s conditions in mind.',
    },
    {
      title: 'Honesty',
      text: 'We are accountable. We know the details of what we build, communicate clearly and fairly, and own each commitment from promise to completion.',
    },
    {
      title: 'Relationships',
      text: 'We build lasting partnerships. We listen to the communities around each project and bring the right expertise together, so each place earns the trust of the people who use it.',
    },
  ],
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '120' },
}

const approach: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Our approach',
    title: 'BUILT FROM\nTHE INSIDE OUT',
    sub: 'An operator’s discipline, in four stages',
    body: 'Operating real estate at scale shows us what makes a building succeed or fail over its working life. Our operating teams review layouts, systems and amenities before contracts are awarded, so each building is planned to keep long-term cost and risk down for the people who own and occupy it.',
  },
  pictures: 'wide',
  images: [{ image: refImage('about-craft', 'A welder at work on a steel frame'), height: 600 }],
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: 'none' },
}

const stages: ItemGridBlock = {
  blockType: 'itemGrid',
  header: { layout: 'none' },
  columns: 4,
  photos: false,
  items: [
    {
      title: 'Site Selection',
      text: 'We acquire land in micro-markets we understand in depth, where the quality of the location and the strength of demand align.',
    },
    {
      title: 'Design for Operation',
      text: 'We bring architects, engineers and operators together at the outset, so every layout, material and system is specified for daily use, with tech-enabled living built in from the start.',
    },
    {
      title: 'Specialist Delivery',
      text: 'We appoint leading contractors and consultants on the strength of their delivery record.',
    },
    {
      title: 'Beyond Handover',
      text: 'We hand over buildings that are straightforward to maintain, with complete documentation and systems planned for long-term upkeep. Residents’ societies may appoint SILA’s Integrated Facility Management team if they choose.',
    },
  ],
  section: { theme: 'limestone', spacingTop: '80', spacingBottom: '160' },
}

const group: FigureGridBlock = {
  blockType: 'figureGrid',
  header: {
    layout: 'split',
    label: 'SILA Group',
    title: 'WHERE EVERY BUSINESS\nPOWERS THE NEXT',
    sub: 'The SILA Group platform',
    body: 'SILA Properties draws on a national platform that manages real estate, advises investors and delivers services across India. This connected view helps us choose the right land, design for real needs and care for each building over its life. The Group’s growth is backed by Samara Capital, Norwest Venture Partners, Permira and the family office of Mahendra Singh Dhoni.',
    cta: {
      label: 'Visit SILA Group',
      type: 'external',
      url: 'https://www.silagroup.co.in',
      style: 'outline',
    },
  },
  columns: 4,
  size: 'f96',
  smallOnPhones: true,
  pattern: 'none',
  items: ['group-sqft', 'group-cities', 'group-professionals', 'group-deals'].map((key) => ({
    stat: statDoc(key),
  })),
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '120' },
}

/**
 * About (reference/v7 d-about-1…3): the hero, our story, the journey, the philosophy, the values,
 * the approach and its four stages, the Group and the enquiry form.
 */
export const aboutPage: PageSeed = {
  slug: 'about',
  title: 'About',
  description:
    'Led by brothers Sahil and Rushabh Vora, SILA Properties develops on one principle: a building should belong to its place.',
  sideways: false,
  layout: [
    pageHeroSeed,
    story,
    timelineSeed,
    statementsSeed,
    values,
    approach,
    stages,
    group,
    enquiry(),
  ],
}
