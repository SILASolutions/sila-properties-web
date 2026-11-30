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
  /** Whether the page scrolls sideways on laptops: every page but home and the policies (ADR-0021). */
  sideways: boolean
}

export const STARTING_LAYOUTS: StartingLayout[] = [
  {
    key: 'service',
    name: 'Service page',
    description:
      'A headline over the pattern, an introduction, the services in numbered rows, and an enquiry form to finish.',
    blocks: ['heroField', 'intro', 'numberedList', 'rowList', 'enquiryBand'],
    sideways: true,
  },
  {
    key: 'story',
    name: 'Story page',
    description:
      'A photo mosaic, words beside a photo, a timeline, the values, and a closing band.',
    blocks: ['heroMosaic', 'split', 'timeline', 'values', 'ctaBand'],
    sideways: true,
  },
  {
    key: 'figures',
    name: 'Figures page',
    description:
      'A headline, an introduction, figures in a grid and counted in squares, and a closing band.',
    blocks: ['heroField', 'intro', 'figureGrid', 'countedFigures', 'ctaBand'],
    sideways: true,
  },
  {
    key: 'text',
    name: 'Text page',
    description: 'An introduction and formatted text, scrolling down: for policies and notices.',
    blocks: ['intro', 'richText'],
    sideways: false,
  },
  {
    key: 'empty',
    name: 'Empty page',
    description: 'No sections yet: add your own in the editor.',
    blocks: [],
    sideways: true,
  },
]

/** A layout's sections, from the samples, each a section of its own. */
export function sectionsFor(
  blocks: readonly string[],
  starters: Record<string, Section>,
): Section[] {
  return blocks.map((slug) => fresh(starters[slug] ?? { blockType: slug }))
}
