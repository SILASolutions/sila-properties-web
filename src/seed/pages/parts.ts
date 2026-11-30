import { enquiryBandSeed } from '@/blocks/EnquiryBand/seed'
import { heroFieldSeed } from '@/blocks/HeroField/seed'
import { insightsGridSeed } from '@/blocks/InsightsGrid/seed'
import { introSeed } from '@/blocks/Intro/seed'
import type { LayoutBlock } from '@/blocks/RenderBlocks'
import { tileImageSeed } from '@/blocks/TileImage/seed'
import type {
  EnquiryBandBlock,
  HeroFieldBlock,
  InsightsGridBlock,
  IntroBlock,
  SectionSettings,
  TileImageBlock,
} from '@/payload-types'

import { divisionBySlug } from '../divisions'
import { refImage } from '../images'

/**
 * A page of the reference site, rebuilt from blocks. Block seeds are reused where a section
 * matches one; the rest is the reference's copy, section by section.
 */
export type PageSeed = {
  /** The page's slug ("home" for the home page). */
  slug: string
  title: string
  /** The parent page's slug, for nested paths such as /services/facilities. */
  parent?: string
  /** The page's meta title, when it isn't the page title (the site name follows it). */
  metaTitle?: string
  /** The page's meta description. */
  description: string
  /** The home page ends on its story's contact panel on desktop, as the reference does. */
  hideFooterOnDesktop?: boolean
  /**
   * The sections run left to right on laptops and desktops (ADR-0021). Every page does but the
   * home page, whose story already runs sideways, and the pages of long text.
   */
  sideways?: boolean
  layout: LayoutBlock[]
}

/** A section spacing: a preset, or [desktop, mobile] frame pixels. */
type Space = 'none' | '72' | '96' | '150' | [number, number]

/**
 * A block with its section spacing changed. Where a reference section is followed by a band
 * with a margin (`.mtv`), the cotton gap becomes this block's bottom spacing.
 */
export function spaced<T extends { section?: SectionSettings | null }>(
  block: T,
  { top, bottom }: { top?: Space; bottom?: Space },
): T {
  const section: SectionSettings = { ...block.section }
  const custom = { ...section.customSpacing }
  if (top !== undefined) {
    section.spacingTop = Array.isArray(top) ? 'custom' : top
    if (Array.isArray(top)) [custom.topDesktop, custom.topMobile] = top
  }
  if (bottom !== undefined) {
    section.spacingBottom = Array.isArray(bottom) ? 'custom' : bottom
    if (Array.isArray(bottom)) [custom.bottomDesktop, custom.bottomMobile] = bottom
  }
  return { ...block, section: { ...section, customSpacing: custom } }
}

/**
 * A section with bottom padding, followed by a band (the enquiry band). On phones the reference
 * pulls the band 48 frame px up over the padding (`.pb + .band`), leaving 24 of the 72.
 */
export const beforeBand = <T extends { section?: SectionSettings | null }>(block: T): T =>
  spaced(block, { bottom: [150, 24] })

/** An inner page's hero (the reference's `.hero`); its pattern is the reference's ROUTE_PAT. */
export const hero = (
  fields: Pick<HeroFieldBlock, 'label' | 'sub' | 'title' | 'pattern'> & Partial<HeroFieldBlock>,
): HeroFieldBlock => ({
  ...heroFieldSeed,
  smallOnPhones: false,
  wide: false,
  division: null,
  ...fields,
})

/** The tile-mosaic photo under a hero (the reference's `figure.tm.imgb`). */
export const tile = (
  name: string,
  alt: string,
  mobile?: { name: string; alt: string },
): TileImageBlock => ({
  ...tileImageSeed,
  image: refImage(name, alt),
  mobileImage: mobile ? refImage(mobile.name, mobile.alt) : null,
})

/** A division page's intro: a lead line and a paragraph. */
export const intro = (lead: string, body: string): IntroBlock => ({
  ...introSeed,
  lead,
  body,
  extra: 'none',
  figures: [],
})

/** The proposal line the reference gives the home and approach pages' enquiry band. */
export const PROPOSAL =
  'Tell us about your site, asset or portfolio. We’ll come back with a proposal built around it.'

/**
 * The enquiry band that ends every page but Contact (the reference's `enqHTML`). Division pages
 * take their closing line as its title, with the division preselected.
 */
export const enquiry = ({
  title = 'READY TO MOVE FURTHER?',
  body = 'Tell us about your requirement and the right team will be in touch.',
  division = null,
  buttonLabel = null,
  hideOn,
}: {
  title?: string
  body?: string
  division?: string | null
  buttonLabel?: string | null
  hideOn?: 'desktop'
} = {}): EnquiryBandBlock => ({
  ...enquiryBandSeed,
  title,
  body,
  division,
  buttonLabel,
  section: { ...enquiryBandSeed.section, hideOn: hideOn ?? 'none' },
})

/**
 * A division page's case studies (M10): the newest three about the division, before its enquiry
 * band. No line when there are none, so the section only shows once a case study exists.
 */
export const caseStudies = (division: string): InsightsGridBlock =>
  beforeBand({
    ...insightsGridSeed,
    header: { layout: 'stacked', label: 'Case studies', title: 'OUR WORK IN PRACTICE.' },
    type: 'case-study',
    division: divisionBySlug(division),
    tabs: false,
    limit: 3,
    emptyText: '',
  })
