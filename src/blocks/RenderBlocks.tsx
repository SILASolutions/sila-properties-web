import type { ComponentType } from 'react'

import type { Locale } from '@/i18n/config'
import type { Page } from '@/payload-types'

import { NumberedListBlock } from './NumberedList/Component'
import { RowListBlock } from './RowList/Component'
import { ItemGridBlock } from './ItemGrid/Component'
import { TimelineBlock } from './Timeline/Component'
import { LeadersSliderBlock } from './LeadersSlider/Component'
import { InsightsGridBlock } from './InsightsGrid/Component'
import { JobsListBlock } from './JobsList/Component'
import { DownloadsListBlock } from './DownloadsList/Component'
import { EnquiryBandBlock } from './EnquiryBand/Component'
import { ContactBlockBlock } from './ContactBlock/Component'
import { CareersApplyBlock } from './CareersApply/Component'
import { CareersBandBlock } from './CareersBand/Component'
import { CTABandBlock } from './CTABand/Component'
import { FigureGridBlock } from './FigureGrid/Component'
import { HeroFieldBlock } from './HeroField/Component'
import { ThankYouBlock } from './ThankYou/Component'
import { OfficeMapBlock } from './OfficeMap/Component'
import { PortfolioGridBlock } from './PortfolioGrid/Component'
import { PartnersGridBlock } from './PartnersGrid/Component'
import { FoundersBlock } from './Founders/Component'
import { StatementsBlock } from './Statements/Component'
import { PageHeroBlock } from './PageHero/Component'
import { ProjectsShowcaseBlock } from './ProjectsShowcase/Component'
import { QuoteBandBlock } from './QuoteBand/Component'
import { StatementBlock } from './Statement/Component'
import { HomeHeroBlock } from './HomeHero/Component'
import { ImagePairBlock } from './ImagePair/Component'
import { IntroBlock } from './Intro/Component'
import { RichTextBlock } from './RichText/Component'
import { SplitBlock } from './Split/Component'
import { StatGroupsBlock } from './StatGroups/Component'
import { TileImageBlock } from './TileImage/Component'
import { type BlockContext, isVisible } from './section-props'

export type LayoutBlock = NonNullable<Page['layout']>[number]
type BlockType = LayoutBlock['blockType']

/**
 * Block slug → server component. Each block registers here and in the Pages `layout` field;
 * see "How to add a block" in CLAUDE.md.
 */
const blockComponents: {
  [K in BlockType]: ComponentType<Extract<LayoutBlock, { blockType: K }> & BlockContext>
} = {
  heroField: HeroFieldBlock,
  split: SplitBlock,
  thankYou: ThankYouBlock,
  officeMap: OfficeMapBlock,
  portfolioGrid: PortfolioGridBlock,
  partnersGrid: PartnersGridBlock,
  founders: FoundersBlock,
  statements: StatementsBlock,
  pageHero: PageHeroBlock,
  projectsShowcase: ProjectsShowcaseBlock,
  quoteBand: QuoteBandBlock,
  statement: StatementBlock,
  homeHero: HomeHeroBlock,
  intro: IntroBlock,
  tileImage: TileImageBlock,
  pictures: ImagePairBlock,
  richText: RichTextBlock,
  statGroups: StatGroupsBlock,
  figureGrid: FigureGridBlock,
  numberedList: NumberedListBlock,
  rowList: RowListBlock,
  itemGrid: ItemGridBlock,
  timeline: TimelineBlock,
  leadersSlider: LeadersSliderBlock,
  ctaBand: CTABandBlock,
  insightsGrid: InsightsGridBlock,
  jobsList: JobsListBlock,
  downloadsList: DownloadsListBlock,
  enquiryBand: EnquiryBandBlock,
  contactBlock: ContactBlockBlock,
  careersBand: CareersBandBlock,
  careersApply: CareersApplyBlock,
}

type Props = {
  blocks: readonly LayoutBlock[] | null | undefined
  locale: Locale
  /**
   * These blocks start the page, so the first holds its main heading. False for the later runs
   * of a sideways page (src/scroll/SidewaysBlocks.tsx).
   */
  startsPage?: boolean
}

/** A page's blocks in order, leaving out those outside their visibility window. */
export function RenderBlocks({ blocks, locale, startsPage = true }: Props) {
  const visible = (blocks ?? []).filter((block) => isVisible(block.section))
  if (!visible.length) return null

  return (
    <>
      {visible.map((block, index) => {
        const Block = blockComponents[block.blockType] as ComponentType<LayoutBlock & BlockContext>
        return Block ? (
          <Block
            key={block.id ?? index}
            {...block}
            locale={locale}
            isFirst={startsPage && index === 0}
          />
        ) : null
      })}
    </>
  )
}
