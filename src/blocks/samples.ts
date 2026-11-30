import { timelineSeed } from './Timeline/seed'
import { leadersSliderSeed } from './LeadersSlider/seed'
import { insightsGridSeed } from './InsightsGrid/seed'
import { jobsListSeed } from './JobsList/seed'
import { downloadsListSeed } from './DownloadsList/seed'
import { enquiryBandSeed } from './EnquiryBand/seed'
import { contactBlockSeed } from './ContactBlock/seed'
import { careersApplySeed } from './CareersApply/seed'
import { careersBandSeed } from './CareersBand/seed'
import { itemGridPhotosSeed, itemGridSeed } from './ItemGrid/seed'
import { numberedListLargeSeed, numberedListSeed } from './NumberedList/seed'
import { rowListSeed } from './RowList/seed'
import { ctaBandSeed } from './CTABand/seed'
import { figureGridSeed, figureMetersSeed } from './FigureGrid/seed'
import { heroFieldSeed } from './HeroField/seed'
import { thankYouSeed } from './ThankYou/seed'
import { officeMapSeed } from './OfficeMap/seed'
import { portfolioGridSeed } from './PortfolioGrid/seed'
import { partnersGridSeed } from './PartnersGrid/seed'
import { foundersSeed } from './Founders/seed'
import { statementsSeed } from './Statements/seed'
import { pageHeroSeed } from './PageHero/seed'
import { projectsShowcaseSeed } from './ProjectsShowcase/seed'
import { quoteBandSeed } from './QuoteBand/seed'
import { statementSeed } from './Statement/seed'
import { homeHeroSeed } from './HomeHero/seed'
import { imagePairSeed, photoStripSeed } from './ImagePair/seed'
import { introSeed } from './Intro/seed'
import type { LayoutBlock } from './RenderBlocks'
import { richTextSeed } from './RichText/seed'
import { splitSeed, splitStripSeed } from './Split/seed'
import { statGroupsSeed } from './StatGroups/seed'
import { tileImageSeed } from './TileImage/seed'

/** Each block's seed content, as the kitchen sink and the admin thumbnails show it. */
export const BLOCK_SAMPLES: { name: string; block: LayoutBlock }[] = [
  { name: 'HeroField', block: heroFieldSeed },
  { name: 'Split', block: splitSeed },
  { name: 'Split with photo strip', block: splitStripSeed },
  { name: 'Intro', block: introSeed },
  { name: 'TileImage', block: tileImageSeed },
  { name: 'ImagePair', block: imagePairSeed },
  { name: 'PhotoStrip', block: photoStripSeed },
  { name: 'HomeHero', block: homeHeroSeed },
  { name: 'Statement', block: statementSeed },
  { name: 'QuoteBand', block: quoteBandSeed },
  { name: 'ProjectsShowcase', block: projectsShowcaseSeed },
  { name: 'PageHero', block: pageHeroSeed },
  { name: 'Statements', block: statementsSeed },
  { name: 'Founders', block: foundersSeed },
  { name: 'PartnersGrid', block: partnersGridSeed },
  { name: 'PortfolioGrid', block: portfolioGridSeed },
  { name: 'OfficeMap', block: officeMapSeed },
  { name: 'ThankYou', block: thankYouSeed },
  { name: 'RichText', block: richTextSeed },
  { name: 'StatGroups', block: statGroupsSeed },
  { name: 'FigureGrid', block: figureGridSeed },
  { name: 'FigureGrid with meters', block: figureMetersSeed },
  { name: 'NumberedList', block: numberedListSeed },
  { name: 'NumberedList large', block: numberedListLargeSeed },
  { name: 'RowList', block: rowListSeed },
  { name: 'ItemGrid', block: itemGridSeed },
  { name: 'ItemGrid with photos', block: itemGridPhotosSeed },
  { name: 'Timeline', block: timelineSeed },
  { name: 'LeadersSlider', block: leadersSliderSeed },
  { name: 'CTABand', block: ctaBandSeed },
  { name: 'InsightsGrid', block: insightsGridSeed },
  { name: 'JobsList', block: jobsListSeed },
  { name: 'DownloadsList', block: downloadsListSeed },
  { name: 'EnquiryBand', block: enquiryBandSeed },
  { name: 'ContactBlock', block: contactBlockSeed },
  { name: 'CareersBand', block: careersBandSeed },
  { name: 'CareersApply', block: careersApplySeed },
]
