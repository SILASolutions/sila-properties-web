import { fresh, type Section } from './layout-ops'

/**
 * Starting layouts for a new page (ADR-0027): a page's usual sections, each filled with its
 * kitchen-sink sample so the page is drawn at once and typed over. Built from the existing blocks,
 * as CLAUDE.md asks of screens the reference doesn't draw. Staff text, like the admin's.
 */
export type StartingLayout = {
  key: string
  name: string
  description: string
  blocks: string[]
  /** Whether the page scrolls sideways on laptops (an engine option; this design scrolls down). */
  sideways: boolean
}

export const STARTING_LAYOUTS: StartingLayout[] = [
  {
    key: 'service',
    name: 'Inner page',
    description:
      'The page hero with its breadcrumb, words beside a photo, cards of items, and the enquiry form to finish.',
    blocks: ['pageHero', 'split', 'itemGrid', 'enquiryBand'],
    sideways: false,
  },
  {
    key: 'story',
    name: 'Story page',
    description:
      'The page hero, words beside a photo, statements on cards, the journey, and the founder’s words.',
    blocks: ['pageHero', 'split', 'statements', 'timeline', 'quoteBand'],
    sideways: false,
  },
  {
    key: 'figures',
    name: 'Figures page',
    description: 'The page hero, words beside a photo, figures in a grid, and the enquiry form.',
    blocks: ['pageHero', 'split', 'figureGrid', 'enquiryBand'],
    sideways: false,
  },
  {
    key: 'text',
    name: 'Text page',
    description: 'The page hero and formatted text: for policies and notices.',
    blocks: ['pageHero', 'richText'],
    sideways: false,
  },
  {
    key: 'empty',
    name: 'Empty page',
    description: 'No sections yet: add your own in the editor.',
    blocks: [],
    sideways: false,
  },
]

/** A layout's sections, from the samples, each a section of its own. */
export function sectionsFor(
  blocks: readonly string[],
  starters: Record<string, Section>,
): Section[] {
  return blocks.map((slug) => fresh(starters[slug] ?? { blockType: slug }))
}
