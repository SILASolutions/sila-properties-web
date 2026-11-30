/**
 * Sample content for the kitchen sink's motion section, copied from the SILA Properties design
 * (reference/v7). On real pages it comes from block fields and collections.
 */
import type { Milestone } from '@/motion/diagrams/Timeline'

export const HERO = {
  label: 'About us',
  sub: 'One principle, every project.',
  title: ['SHAPED', 'BY PLACE'],
}

/** Meter demos: the values only exercise the meters; they aren't figures of the company's. */
export const RESULTS = [
  { value: 'Sample 30%', label: 'A meter at thirty', meter: 30, range: 10 },
  { value: 'Sample 60%', label: 'A meter at sixty', meter: 60, delay: 150 },
  { value: 'Sample 90%', label: 'A meter at ninety', meter: 90, delay: 300 },
]

export const MILESTONES: Milestone[] = [
  { year: '2010', text: 'Founded in Mumbai as an integrated facility management company.' },
  {
    year: '2014',
    text: 'Formed a joint venture with Construction Management & Development (CM&D), USA, entering project management and real estate advisory.',
  },
  { year: '2015', text: 'Received investment from prominent family offices and INSEAD faculty.' },
  {
    year: '2018',
    text: 'Acquired CM&D’s full stake in the joint venture and began building our proprietary technology platform.',
  },
  { year: '2019', text: 'Launched SILA Properties, the Group’s development business.' },
]

export const IMAGE_ALT = 'Sample image built from brand-coloured squares'
