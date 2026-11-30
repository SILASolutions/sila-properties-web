import type { Media, Milestone, Person } from '@/payload-types'

import { refImage } from './images'

/**
 * The company's content from the SILA Properties design (reference/v7): the journey on About and
 * the people on People. Portraits come with the owner's photos (M5); until then their frames
 * stay empty.
 */
const stamp = { updatedAt: '2026-11-30T00:00:00.000Z', createdAt: '2026-11-30T00:00:00.000Z' }

/** About, "Our journey": SILA Group's milestones since 2010. */
export const MILESTONES: Milestone[] = [
  ['2010', 'Founded in Mumbai as an integrated facility management company.'],
  [
    '2014',
    'Formed a joint venture with Construction Management & Development (CM&D), USA, entering project management and real estate advisory.',
  ],
  ['2015', 'Received investment from prominent family offices and INSEAD faculty.'],
  [
    '2018',
    'Acquired CM&D’s full stake in the joint venture and began building our proprietary technology platform.',
  ],
  ['2019', 'Secured private equity investment from Norwest Venture Partners, USA.'],
  ['2019', 'Launched SILA Properties, the Group’s development business.'],
  ['2022', 'Acquired 100% of FFServices from the Shapoorji Pallonji Group.'],
  [
    '2024',
    'Crossed a ₹1,000 Cr revenue run rate in the services business, and welcomed investment from the MS Dhoni Family Office.',
  ],
  ['2025', 'Launched the Material Handling Equipment business.'],
  ['2026', 'Acquired 100% of SMS Integrated Facility Services from Samara Capital.'],
  [
    '2026',
    'Permira made its India entry with a USD 100 million investment in SILA’s business services platform.',
  ],
  ['2026', 'The family offices of Godrej, JSW, Lodha and Sattva invested in SILA.'],
].map(([year, text], i) => ({ id: i + 1, year: year!, text: text!, order: i + 1, ...stamp }))

const ONE_LINERS: Record<string, string> = {
  'Sahil Vora': 'Building a platform anchored in long-term value.',
  'Rushabh Vora': 'Global finance experience, applied at scale.',
}

/**
 * Portraits from the design (reference/v7: the founders' cards on d-people-1, the team's on
 * team-d). The rest show their initials until a photo comes.
 */
const portrait = (file: string, name: string) => refImage(file, `${name}, portrait`)
const PORTRAITS: Record<string, Media> = {
  'Sahil Vora': portrait('founder-sahil-vora', 'Sahil Vora'),
  'Rushabh Vora': portrait('founder-rushabh-vora', 'Rushabh Vora'),
  'Hari Kishan Movva': portrait('team-hari-kishan-movva', 'Hari Kishan Movva'),
  'Preetam Duseja': portrait('team-preetam-duseja', 'Preetam Duseja'),
  'Brijay Arya': portrait('team-brijay-arya', 'Brijay Arya'),
  'Aditi Shah': portrait('team-aditi-shah', 'Aditi Shah'),
  'Dr Shantanu Paul': portrait('team-dr-shantanu-paul', 'Dr Shantanu Paul'),
  'Rhea Silva': portrait('team-rhea-silva', 'Rhea Silva'),
}

/** People: the founders, then the Properties team, in the design's order. */
export const LEADERS: Person[] = (
  [
    [
      'Sahil Vora',
      'Founder',
      'Founders',
      'Sahil co-founded SILA with his brother Rushabh in 2010, after working at George Weiss Associates in New York. An Economics graduate of Trinity College, he has grown SILA into a pan-India platform built on operational excellence, financial discipline and long-term value. A former India squash representative, he is the reigning Over-40 Masters National Squash Champion.',
    ],
    [
      'Rushabh Vora',
      'Co-founder and Managing Director',
      'Founders',
      'Rushabh began his career in global finance with Lazard, UBS and BGC Partners in Singapore and New York. He leads SILA’s services businesses and has helped build the Group through strong organic growth and well-judged acquisitions. He holds an MBA from INSEAD and studied at Trinity College.',
    ],
    ['Hari Kishan Movva', 'Finance & Business Development', 'Properties team', null],
    ['Preetam Duseja', 'Engineering', 'Properties team', null],
    ['Hiren Wala', 'Planning and Project Controls', 'Properties team', null],
    ['Brijay Arya', 'Head of Sales', 'Properties team', null],
    ['Aditi Shah', 'Head of Design', 'Properties team', null],
    ['Dr Shantanu Paul', 'Technical Services', 'Properties team', null],
    ['Rhea Silva', 'Strategy', 'Properties team', null],
    ['Tanya Breja Dias', 'Marketing', 'Properties team', null],
    ['Payal Sondhi', 'People', 'Properties team', null],
  ] as const
).map(([name, title, group, bio], i) => ({
  id: i + 1,
  name,
  title,
  group,
  // The founders' line under their names (reference/v7 d-people-1).
  oneLiner: ONE_LINERS[name] ?? null,
  bio,
  portrait: PORTRAITS[name] ?? null,
  order: i + 1,
  ...stamp,
}))

/** Client names by sector: an engine feature the SILA Properties design doesn't use. */
export const CLIENT_NAME_GROUPS: [string, string[]][] = []
