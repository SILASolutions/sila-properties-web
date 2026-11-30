import { Section } from '@/design/primitives/Section'
import { TileMosaic } from '@/motion/TileMosaic'
import type { TileImageBlock as TileImageData } from '@/payload-types'

import { doc, focalOf } from '../content'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `figure.tm.imgb`: 640 frame px tall (300 on phones), edge to edge. */
export function TileImageBlock({
  image,
  mobileImage,
  edge,
  columns,
  section,
}: TileImageData & BlockContext) {
  const desktop = doc(image)
  if (!desktop?.url) {
    // No photo yet: the empty frame, as the reference shows it until its photo loads.
    return (
      <Section {...sectionProps(section)}>
        <figure className="tm imgb" aria-hidden="true" />
      </Section>
    )
  }
  return (
    <Section {...sectionProps(section)}>
      <TileMosaic
        src={desktop.url}
        srcMobile={doc(mobileImage)?.url ?? undefined}
        edge={edge ?? 'r'}
        cols={columns ?? undefined}
        focal={focalOf(image)}
        label={desktop.alt}
        className="imgb"
      />
    </Section>
  )
}
