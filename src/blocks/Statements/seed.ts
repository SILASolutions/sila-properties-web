import type { StatementsBlock } from '@/payload-types'

/** About, "Our philosophy" (reference/v7 d-about-2). */
export const statementsSeed: StatementsBlock = {
  blockType: 'statements',
  header: {
    layout: 'split',
    label: 'Our philosophy',
    title: 'BUILDING\nBEYOND TODAY',
    sub: 'Value for generations',
    body: 'We hold ourselves to a long-term measure of success. It shapes the land we acquire, the partners we appoint and the buildings we hand over. A SILA address should earn its place in the city on opening day and still justify it twenty years on.',
  },
  items: [
    { label: 'Our vision', text: 'To set the standard for how Mumbai lives and works.' },
    {
      label: 'Our purpose',
      text: 'To develop real estate that performs for the people who use it and strengthens the neighbourhoods and city around it.',
    },
  ],
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: '160' },
}
