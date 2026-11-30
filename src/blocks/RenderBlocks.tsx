import type { ComponentType } from 'react'

import type { Locale } from '@/i18n/config'
import type { Page } from '@/payload-types'

import { NumberedListBlock } from './NumberedList/Component'
import { GroupedServicesBlock } from './GroupedServices/Component'
import { RowListBlock } from './RowList/Component'
import { ItemGridBlock } from './ItemGrid/Component'
import { ValuesBlock } from './Values/Component'
import { CycleBlock } from './Cycle/Component'
import { OutputModelBlock } from './OutputModel/Component'
import { StepPathBlock } from './StepPath/Component'
import { Model4MBlock } from './Model4M/Component'
import { OptionCardsBlock } from './OptionCards/Component'
import { FeatureFM360Block } from './FeatureFM360/Component'
import { CitiesStripBlock } from './CitiesStrip/Component'
import { DivisionCardsBlock } from './DivisionCards/Component'
import { ServiceRowsBlock } from './ServiceRows/Component'
import { TimelineBlock } from './Timeline/Component'
import { LeadersSliderBlock } from './LeadersSlider/Component'
import { ClientGroupsBlock } from './ClientGroups/Component'
import { ProjectDirectoryBlock } from './ProjectDirectory/Component'
import { InsightsGridBlock } from './InsightsGrid/Component'
import { JobsListBlock } from './JobsList/Component'
import { DownloadsListBlock } from './DownloadsList/Component'
import { EnquiryBandBlock } from './EnquiryBand/Component'
import { ContactBlockBlock } from './ContactBlock/Component'
import { CareersApplyBlock } from './CareersApply/Component'
import { CareersBandBlock } from './CareersBand/Component'
import { CountedFiguresBlock } from './CountedFigures/Component'
import { CTABandBlock } from './CTABand/Component'
import { FigureGridBlock } from './FigureGrid/Component'
import { FootprintBlock } from './Footprint/Component'
import { HeroFieldBlock } from './HeroField/Component'
import { HeroMosaicBlock } from './HeroMosaic/Component'
import { HeroSitesGridBlock } from './HeroSitesGrid/Component'
import { HorizontalStoryBlock } from './HorizontalStory/Component'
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
  heroSitesGrid: HeroSitesGridBlock,
  heroMosaic: HeroMosaicBlock,
  horizontalStory: HorizontalStoryBlock,
  split: SplitBlock,
  intro: IntroBlock,
  tileImage: TileImageBlock,
  pictures: ImagePairBlock,
  richText: RichTextBlock,
  footprint: FootprintBlock,
  statGroups: StatGroupsBlock,
  figureGrid: FigureGridBlock,
  countedFigures: CountedFiguresBlock,
  numberedList: NumberedListBlock,
  groupedServices: GroupedServicesBlock,
  rowList: RowListBlock,
  itemGrid: ItemGridBlock,
  values: ValuesBlock,
  cycle: CycleBlock,
  outputModel: OutputModelBlock,
  stepPath: StepPathBlock,
  model4m: Model4MBlock,
  optionCards: OptionCardsBlock,
  featureFM360: FeatureFM360Block,
  citiesStrip: CitiesStripBlock,
  divisionCards: DivisionCardsBlock,
  serviceRows: ServiceRowsBlock,
  timeline: TimelineBlock,
  leadersSlider: LeadersSliderBlock,
  clientGroups: ClientGroupsBlock,
  ctaBand: CTABandBlock,
  projectDirectory: ProjectDirectoryBlock,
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
