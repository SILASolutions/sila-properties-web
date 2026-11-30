import type { ItemGridBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** Approach: what keeps quality up and costs down, five across under a caption. */
export const itemGridSeed: ItemGridBlock = {
  blockType: 'itemGrid',
  header: { layout: 'caption', label: 'What keeps quality up and costs down' },
  columns: 5,
  items: [
    ['Scale', 'Optimised operations through our size and experience.'],
    ['Technology', 'Smart systems for energy savings and efficiency.'],
    ['In-house AMC', 'Greater cost control and faster response.'],
    ['Reliever Pool', 'A large, trained backup workforce that ensures smooth operations.'],
    ['Energy Management', 'A dedicated focus on reducing consumption and improving efficiency.'],
  ].map(([title, text]) => ({ title, text })),
  section: { spacingTop: '96', spacingBottom: '150' },
}

/** People, SILA Engage: three items with photos under a split heading. */
export const itemGridPhotosSeed: ItemGridBlock = {
  blockType: 'itemGrid',
  header: {
    layout: 'split',
    label: 'SILA Engage',
    title: 'EXPERIENCES THAT BRING PEOPLE TOGETHER.',
    compactTitle: true,
    lede: 'Our engagement programme enhances the occupant and workforce experience through curated activities, from wellness days, sports tournaments and festive celebrations to fire safety training, English learning sessions and leadership coaching.',
  },
  columns: 3,
  photos: true,
  items: [
    {
      title: 'Occupant Experience',
      text: 'Diwali decor, Office Olympics, Yoga Day, football and cricket tournaments, flea markets, organic markets, dental check-ups and Women’s Day celebrations.',
      image: refImage('ppl-occupant', 'A SILA Champions sports day'),
    },
    {
      title: 'ESG',
      text: 'Scholarships to children of blue-collar workers and an association with Robin Hood Army, with 1,400+ beneficiaries. Working towards zero waste through Trash to Treasure, World Environment Day, tree plantation drives and many more initiatives.',
      image: refImage('ppl-esg', 'SILA team at an ESG drive'),
    },
    {
      title: 'Team Building',
      text: 'Fire safety training, English learning sessions, Housekeeping Week, leadership coaching and Project Unnati.',
      image: refImage('ppl-team', 'SILA team after a team-building session'),
    },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
