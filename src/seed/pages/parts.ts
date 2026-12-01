import { enquiryBandSeed } from '@/blocks/EnquiryBand/seed'
import { heroFieldSeed } from '@/blocks/HeroField/seed'
import { introSeed } from '@/blocks/Intro/seed'
import type { LayoutBlock } from '@/blocks/RenderBlocks'
import { tileImageSeed } from '@/blocks/TileImage/seed'
import type {
  EnquiryBandBlock,
  HeroFieldBlock,
  IntroBlock,
  SectionSettings,
  TileImageBlock,
} from '@/payload-types'

import { refImage } from '../images'

/**
 * A page of the SILA Properties site, built from the engine's blocks with the design's copy
 * (reference/v7). Block seeds are reused where a section matches one. M5 rebuilds every page from
 * the design's own blocks.
 */
export type PageSeed = {
  /** The page's slug ("home" for the home page). */
  slug: string
  title: string
  /** The parent page's slug, for nested paths such as /about/our-story. */
  parent?: string
  /** The page's meta title, when it isn't the page title (the site name follows it). */
  metaTitle?: string
  /** The page's meta description. */
  description: string
  /** Kept out of search engines and the sitemap (a step in a flow, such as the thank-you page). */
  noindex?: boolean
  /** Hides the footer on desktop (an engine option; no page of this design uses it). */
  hideFooterOnDesktop?: boolean
  /** The sections run left to right on desktops (an engine option; this design scrolls down). */
  sideways?: boolean
  layout: LayoutBlock[]
}

/** A section spacing: a preset, or [desktop, mobile] frame pixels. */
type Space = 'none' | '80' | '120' | '160' | [number, number]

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

/** An inner page's hero. */
export const hero = (
  fields: Pick<HeroFieldBlock, 'label' | 'sub' | 'title' | 'pattern'> & Partial<HeroFieldBlock>,
): HeroFieldBlock => ({
  ...heroFieldSeed,
  smallOnPhones: false,
  wide: false,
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

/** An intro: a lead line and a paragraph. */
export const intro = (lead: string, body: string): IntroBlock => ({
  ...introSeed,
  lead,
  body,
  extra: 'none',
  figures: [],
})

/** The enquiry band that ends every page but Contact ("Register your interest"). */
export const enquiry = ({
  title = enquiryBandSeed.title,
  body = enquiryBandSeed.body ?? '',
  hideOn,
}: {
  title?: string
  body?: string
  hideOn?: 'desktop'
} = {}): EnquiryBandBlock => ({
  ...enquiryBandSeed,
  title,
  body,
  section: { ...enquiryBandSeed.section, hideOn: hideOn ?? 'none' },
})
