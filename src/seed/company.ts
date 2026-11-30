import type { Milestone, Person } from '@/payload-types'

import { refImage } from './images'

/**
 * The reference's company content (its MILESTONES, LEADERS and CLIENTS data), for block seeds
 * and the full seed (M6).
 */
const stamp = { updatedAt: '2026-11-05T00:00:00.000Z', createdAt: '2026-11-05T00:00:00.000Z' }

export const MILESTONES: Milestone[] = [
  ['2010', 'Founded in Mumbai as an Integrated Facility Management company.'],
  [
    '2014',
    'Formed a joint venture with Construction Management & Development (CM&D), USA, marking our entry into project management and real estate advisory.',
  ],
  ['2015', 'Received investment from prominent family offices and INSEAD faculty.'],
  [
    '2018',
    'Acquired CM&D’s full stake in the joint venture and began building our proprietary technology platform.',
  ],
  ['2019', 'Secured private equity investment from Norwest Venture Partners, USA.'],
  ['2022', 'Acquired 100% of FFS Food Services from the Shapoorji Pallonji Group.'],
  [
    '2024',
    'Crossed an INR 1,000 Cr revenue run rate in the services business. MS Dhoni Family Office invested in SILA.',
  ],
  ['2025', 'Launched the Material Handling Equipment business.'],
  ['2026', 'Acquired 100% of SMS Integrated Facility Services from Samara Capital.'],
  [
    '2026',
    'Permira made its India entry with a USD 100 million investment in SILA’s business services platform.',
  ],
  ['2026', 'The family offices of Godrej, JSW, Lodha and Sattva invested in SILA.'],
].map(([year, text], i) => ({ id: i + 1, year: year!, text: text!, order: i + 1, ...stamp }))

/** Leaders in Figma's order; those without a portrait show "Portrait to come". */
export const LEADERS: Person[] = (
  [
    ['Sahil Vora', 'Founder', 'sahil', 'Leadership'],
    ['Rushabh Vora', 'Co-founder', 'rushabh', 'Leadership'],
    ['Raghav Kapur', 'Executive Director', 'raghav', 'Leadership'],
    ['Tarun Ramrakhiani', 'Executive Director', 'tarun', 'Facility Management'],
    ['Rushang Sutaria', 'Senior Vice President', 'rushang', 'Real Estate Advisory'],
    ['Jai Sancheti', 'Vice President', 'jai', 'Material Handling Equipment'],
    ['Vinay Deshmukh', 'CEO & Executive Director', 'vinay', 'FFS Food Services'],
    ['Ankit Maheswari', 'Senior Vice President', null, 'Real Estate Advisory'],
    ['Rishikesh Dhodapkar', 'Vice President', null, 'FFS Food Services'],
    ['Rajni Sharma', 'Vice President, Business Development', null, 'FFS Food Services'],
  ] as const
).map(([name, title, portrait, group], i) => ({
  id: i + 1,
  name,
  title,
  group,
  portrait: portrait ? refImage(`ld-${portrait}`, `Portrait of ${name}`) : null,
  order: i + 1,
  ...stamp,
}))

/** Project groups by sector ("name, city"), then client names by sector. */
export const PROJECT_GROUPS: [string, string[]][] = [
  [
    'Commercial',
    [
      'Godrej One & Godrej Two, Mumbai',
      'Altimus, Mumbai',
      'Piramal Agastya, Mumbai',
      'Brigade Tech Gardens, Bengaluru',
      'Cessna Business Park, Bengaluru',
      'Knowledge Realty Trust, Bengaluru',
      'DLF Techpark, Noida',
    ],
  ],
  [
    'Residential',
    [
      '25 South, Mumbai',
      'Lodha Parkside, Mumbai',
      'Oberoi Springs, Mumbai',
      'Piramal Mahalaxmi, Mumbai',
      'Raheja Atlantis, Mumbai',
      'Prestige Lakeside Habitat, Bengaluru',
      'Ahuja Towers, Mumbai',
      'One Avighna Park, Mumbai',
      'Phoenix Kessaku, Bengaluru',
      'Maya',
      '27 Summit',
      'Pelican Grove',
    ],
  ],
  [
    'Hospitality & Clubs',
    [
      'Four Seasons, Mumbai',
      'Taj, Kochi',
      'Taj, Lakshadweep',
      'Taj, Pilibhit House',
      'Taj, Hari Ganga Niwas',
      'Bombay Gymkhana',
      'Khar Gymkhana',
      'Royal Connaught Boat Club',
    ],
  ],
  [
    'Education',
    [
      'BITS School of Management, Mumbai',
      'D.Y. Patil International School, Mumbai',
      'GITAM University',
      'Canadian International School, Bengaluru',
      'B.D. Somani School, Mumbai',
    ],
  ],
  ['Industrial & Retail', ['JSW Group', 'Decathlon']],
  ['Advisory', ['Edelweiss', 'Piramal Finance & Piramal Realty', 'PR Jindal Group']],
]

export const CLIENT_NAME_GROUPS: [string, string[]][] = [
  [
    'Commercial Buildings & Tech Parks',
    [
      'Bagmane',
      'Birla Estates',
      'Blackstone',
      'Brigade',
      'Brookfield',
      'DLF',
      'Edelweiss',
      'Godrej',
      'L&T',
    ],
  ],
  [
    'Healthcare & Hospitals',
    [
      'Aditya Birla Health',
      'Kokilaben Dhirubhai Ambani Hospital',
      'Manipal Hospitals',
      'Marengo Asia Hospitals',
      'Sahyadri Hospitals',
    ],
  ],
  [
    'Malls & Retail',
    ['Bose', 'Decathlon', 'H&M', 'Reliance Retail', 'Massimo Dutti', 'RBL Bank', 'Zara'],
  ],
  [
    'Co-working & Managed Office Spaces',
    [
      '91Springboard',
      'alt.f coworking',
      'ANSR',
      'Awfis',
      'BFlex',
      'Buzzworks',
      'Dextrus',
      'Hive',
      'IndiQube',
      'iSprout',
      'Kalyani Aura',
      'Lewis Workspace',
      'Simpliwork',
      'Table Space',
      'Urbanwrk',
    ],
  ],
  [
    'Commercial Offices & Branches',
    ['Accenture', 'Apple', 'BlackRock', 'Google', 'J.P. Morgan', 'NTT Data', '7-Eleven'],
  ],
  [
    'Banking & BFSI',
    [
      'Aditya Birla Capital',
      'HDFC Bank',
      'ICICI Bank',
      'IDFC First Bank',
      'Kotak Mutual Fund',
      'Paytm',
    ],
  ],
  [
    'Industrial & Warehousing',
    ['Amazon', 'Dai-ichi', 'Honda', 'JSW', 'Mahindra', 'Schneider Electric', 'Vedanta'],
  ],
]
