import type { HorizontalStoryBlock } from '@/payload-types'
import { ENQUIRY_FORM } from '@/seed/forms'
import { refImage } from '@/seed/images'
import { HOME_CLIENTS, SECTORS } from '@/seed/sectors'
import { statDoc } from '@/seed/stats'

type Panel = NonNullable<HorizontalStoryBlock['panels']>[number]

const contact = (label: string) => ({ type: 'external' as const, url: '/contact', label })

/** The reference's home direction C, panels p1–p8. The home page uses p2–p8 (ADR-0001). */
export const STORY_PANELS: Panel[] = [
  {
    blockType: 'storyIntro',
    pattern: '0',
    statement: 'INTEGRATED FACILITIES MANAGEMENT.',
    ctas: [
      {
        cta: { type: 'external', url: '/services', label: 'Explore Our Services', style: 'light' },
      },
      { cta: { ...contact('Request a Proposal'), style: 'ghost' } },
    ],
    title: 'FURTHER\nTOGETHER.',
    theme: 'ink',
  },
  {
    blockType: 'storyImages',
    mosaic: refImage('14', 'Facade cleaning'),
    columns: 18,
    inset: refImage('fg-home-inset', 'Looking up at the tower'),
    insetMobile: refImage('12', 'Looking up at the tower'),
    theme: 'navy',
  },
  {
    blockType: 'storyStatement',
    label: 'Who we are',
    title: 'KEEPING\nYOU AHEAD.',
    body: 'SILA Solutions plans, runs and improves real estate across India. Through four divisions, Integrated Facility Management, Real Estate Advisory, Material Handling Equipment Solutions and Food Services, we cover an asset from its first plan to its daily operation.',
    cta: { type: 'external', url: '/about', label: 'About SILA', style: 'arrow' },
    theme: 'cotton',
  },
  {
    blockType: 'storyFootprint',
    label: 'The SILA footprint',
    title: 'ONE OF INDIA’S LEADING INTEGRATED SERVICES PLATFORMS.',
    body: 'Every figure below reflects the trust our clients place in us, and the scale we continue to build across India.',
    figures: [
      { stat: statDoc('sqft'), label: 'Sq. Ft. Under Management' },
      { stat: statDoc('cities'), label: 'Cities' },
      { stat: statDoc('sites'), label: 'Sites' },
      { stat: statDoc('professionals'), label: 'Dedicated Professionals' },
      { stat: statDoc('clients'), label: 'Clients' },
      { stat: statDoc('retention'), label: 'Contract Retention' },
      { stat: statDoc('years'), label: 'Years of Operation' },
    ],
    theme: 'cotton',
  },
  {
    blockType: 'storyDivisions',
    label: 'From advisory to operations.',
    title: 'FOUR SPECIALIST DIVISIONS, ONE SHARED STANDARD.',
    body: 'Each SILA division is a specialist in its field, supported by shared systems, governance and leadership. Together, they cover the full life of an asset, from design review and due diligence to daily operation, equipment and food services.',
    theme: 'cotton',
  },
  {
    blockType: 'storySectors',
    label: 'Sectors',
    title: 'BUILT ON TRUST. DRIVEN BY RELATIONSHIPS.',
    source: 'manual',
    items: SECTORS.map((text) => ({ text })),
    cta: { type: 'external', url: '/clients', label: 'View Our Clients', style: 'arrow' },
    theme: 'navy',
  },
  {
    blockType: 'storyClients',
    label: 'Clients',
    title: 'A PORTFOLIO OF EXCELLENCE.',
    source: 'manual',
    items: HOME_CLIENTS.map((text) => ({ text })),
    theme: 'cotton',
  },
  {
    blockType: 'storyContact',
    label: 'Get in touch',
    title: 'READY TO\nMOVE FURTHER?',
    body: 'Tell us about your site, asset or portfolio. We’ll come back with a proposal built around it.',
    cta: { ...contact('Request a Proposal'), style: 'light' },
    form: ENQUIRY_FORM,
    buttonLabel: 'Request a Proposal',
    theme: 'ink',
  },
]

export const horizontalStorySeed: HorizontalStoryBlock = {
  blockType: 'horizontalStory',
  label: 'Home',
  panels: STORY_PANELS,
  section: { spacingTop: 'none', spacingBottom: 'none' },
}
