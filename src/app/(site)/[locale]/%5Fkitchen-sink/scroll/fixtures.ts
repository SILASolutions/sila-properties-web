/**
 * Copy for the dev-only scroll demo, from the SILA Properties design (reference/v7). It only
 * exercises the scroll engine (snap stops, the sideways track, the live region); on real pages
 * the words come from the CMS.
 */
export const STORY = {
  label: 'Home',
  /** One panel a screen, left to right: a label and a heading each. */
  panels: [
    { label: 'SILA Properties', title: ['FURTHER', 'TOGETHER.'] },
    { label: 'At a glance', title: ['SIX ADDRESSES,', 'SIX STORIES.'] },
    { label: 'Introduction', title: ['WE ARE CREATING', 'THE PLACES.'] },
    { label: 'City residences', title: ['30 LITTLE', 'GIBBS'] },
    { label: 'Second homes', title: ['INNER', 'CIRCLE'] },
    { label: 'City residences', title: ['SHUBHAM'] },
    { label: 'Grade A workplaces', title: ['SILA', 'TOWER'] },
    { label: 'The SILA difference', title: ['DESIGNED BY THOSE', 'WHO MANAGE BUILDINGS'] },
  ],
}

export const SECTIONS = {
  who: {
    label: 'About us',
    title: 'SHAPED BY PLACE.',
    body: 'Sections that fit the screen are one stop each. Use the wheel, a trackpad, the keyboard or a swipe: one gesture moves one section.',
    jump: 'Jump to the enquiry band',
  },
  tall: {
    label: 'A tall section',
    title: 'THIS SECTION SCROLLS FREELY.',
    rows: Array.from({ length: 10 }, (_, i) => ({
      title: `Row ${i + 1}`,
      text: 'Taller than the screen: it scrolls inside until its bottom edge meets the bottom of the screen, then the next gesture moves on.',
    })),
  },
  cta: {
    title: 'TELL US WHAT YOU’RE LOOKING FOR.',
    body: 'A short band (under 45% of the screen) shares a stop with the section after it.',
  },
  figures: {
    label: 'At a glance',
    title: 'THE LAST SECTION.',
  },
}
