import { Section } from '@/design/primitives/Section'
import type { PicturesBlock as PicturesData } from '@/payload-types'

import { type BlockContext, sectionProps } from '../section-props'
import { Pictures } from './Pictures'

/** An image pair or photo strip on its own (the reference's `.pics` and `.strip`). */
export function ImagePairBlock({ pictures, images, section }: PicturesData & BlockContext) {
  return (
    <Section {...sectionProps(section)} grid>
      <Pictures kind={pictures} images={images} />
    </Section>
  )
}
