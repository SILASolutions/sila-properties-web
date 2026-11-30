import { cycleSeed } from './Cycle/seed'
import { outputModelSeed } from './OutputModel/seed'
import { stepPathSeed } from './StepPath/seed'
import { model4MSeed } from './Model4M/seed'
import { optionCardsSeed } from './OptionCards/seed'
import { featureFM360Seed } from './FeatureFM360/seed'
import { citiesStripSeed } from './CitiesStrip/seed'
import { divisionCardsSeed } from './DivisionCards/seed'
import { serviceRowsSeed } from './ServiceRows/seed'
import { timelineSeed } from './Timeline/seed'
import { leadersSliderSeed } from './LeadersSlider/seed'
import { clientGroupsSeed } from './ClientGroups/seed'
import { projectDirectorySeed } from './ProjectDirectory/seed'
import { insightsGridSeed } from './InsightsGrid/seed'
import { jobsListSeed } from './JobsList/seed'
import { downloadsListSeed } from './DownloadsList/seed'
import { enquiryBandSeed } from './EnquiryBand/seed'
import { contactBlockSeed } from './ContactBlock/seed'
import { careersApplySeed } from './CareersApply/seed'
import { careersBandSeed } from './CareersBand/seed'
import { countedFiguresSeed } from './CountedFigures/seed'
import { groupedServicesSeed } from './GroupedServices/seed'
import { itemGridPhotosSeed, itemGridSeed } from './ItemGrid/seed'
import { numberedListLargeSeed, numberedListSeed } from './NumberedList/seed'
import { rowListModelSeed, rowListPriceSeed, rowListSeed } from './RowList/seed'
import { valuesSeed } from './Values/seed'
import { ctaBandSeed } from './CTABand/seed'
import { figureGridSeed, figureMetersSeed } from './FigureGrid/seed'
import { footprintSeed } from './Footprint/seed'
import { heroDivisionSeed, heroFieldSeed } from './HeroField/seed'
import { heroMosaicSeed } from './HeroMosaic/seed'
import { heroSitesGridSeed } from './HeroSitesGrid/seed'
import { horizontalStorySeed } from './HorizontalStory/seed'
import { imagePairSeed, photoStripSeed } from './ImagePair/seed'
import { introOptionsSeed, introSeed } from './Intro/seed'
import type { LayoutBlock } from './RenderBlocks'
import { richTextSeed } from './RichText/seed'
import { splitSeed, splitStripSeed } from './Split/seed'
import { statGroupsSeed } from './StatGroups/seed'
import { tileImageSeed } from './TileImage/seed'

/** Each block's seed content, as the kitchen sink and the admin thumbnails show it. */
export const BLOCK_SAMPLES: { name: string; block: LayoutBlock }[] = [
  { name: 'HeroField', block: heroFieldSeed },
  { name: 'HeroField with division mark', block: heroDivisionSeed },
  { name: 'HeroSitesGrid', block: heroSitesGridSeed },
  { name: 'HeroMosaic', block: heroMosaicSeed },
  { name: 'HorizontalStory', block: horizontalStorySeed },
  { name: 'Split', block: splitSeed },
  { name: 'Split with photo strip', block: splitStripSeed },
  { name: 'Intro', block: introSeed },
  { name: 'Intro with options', block: introOptionsSeed },
  { name: 'TileImage', block: tileImageSeed },
  { name: 'ImagePair', block: imagePairSeed },
  { name: 'PhotoStrip', block: photoStripSeed },
  { name: 'RichText', block: richTextSeed },
  { name: 'Footprint', block: footprintSeed },
  { name: 'StatGroups', block: statGroupsSeed },
  { name: 'FigureGrid', block: figureGridSeed },
  { name: 'FigureGrid with meters', block: figureMetersSeed },
  { name: 'CountedFigures', block: countedFiguresSeed },
  { name: 'NumberedList', block: numberedListSeed },
  { name: 'NumberedList large', block: numberedListLargeSeed },
  { name: 'GroupedServices', block: groupedServicesSeed },
  { name: 'RowList', block: rowListSeed },
  { name: 'RowList with 4M model', block: rowListModelSeed },
  { name: 'RowList with price scale', block: rowListPriceSeed },
  { name: 'ItemGrid', block: itemGridSeed },
  { name: 'ItemGrid with photos', block: itemGridPhotosSeed },
  { name: 'Values', block: valuesSeed },
  { name: 'Cycle', block: cycleSeed },
  { name: 'OutputModel', block: outputModelSeed },
  { name: 'StepPath', block: stepPathSeed },
  { name: 'Model4M', block: model4MSeed },
  { name: 'OptionCards', block: optionCardsSeed },
  { name: 'FeatureFM360', block: featureFM360Seed },
  { name: 'CitiesStrip', block: citiesStripSeed },
  { name: 'DivisionCards', block: divisionCardsSeed },
  { name: 'ServiceRows', block: serviceRowsSeed },
  { name: 'Timeline', block: timelineSeed },
  { name: 'LeadersSlider', block: leadersSliderSeed },
  { name: 'ClientGroups', block: clientGroupsSeed },
  { name: 'CTABand', block: ctaBandSeed },
  { name: 'ProjectDirectory', block: projectDirectorySeed },
  { name: 'InsightsGrid', block: insightsGridSeed },
  { name: 'JobsList', block: jobsListSeed },
  { name: 'DownloadsList', block: downloadsListSeed },
  { name: 'EnquiryBand', block: enquiryBandSeed },
  { name: 'ContactBlock', block: contactBlockSeed },
  { name: 'CareersBand', block: careersBandSeed },
  { name: 'CareersApply', block: careersApplySeed },
]
