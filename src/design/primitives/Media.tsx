import Image, { getImageProps } from 'next/image'
import type { CSSProperties } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import type { PatternId } from '@/motion/halftone/field'
import { HalftoneReveal } from '@/motion/HalftoneReveal'

/** The parts of a Payload Media document the frame needs. */
export type MediaImage = {
  url: string
  /** Required: every image has alt text (CLAUDE.md content rule 4). */
  alt: string
  /** Focal point in percent, as Payload stores it (50/50 is the centre). */
  focalX?: number | null
  focalY?: number | null
}

type MediaProps = {
  image?: MediaImage | null
  /** A different photo for phones (the reference's `data-src-m`), shown below 761px. */
  mobileImage?: MediaImage | null
  /** Shown on the placeholder while there's no image (e.g. "Portrait to come"). */
  caption?: string
  /** next/image `sizes`; defaults to the full viewport width. */
  sizes?: string
  /** Only for the hero image (BLUEPRINT §11). */
  priority?: boolean
  /** Halftone reveal on enter: a mask in the section ground dissolves in this pattern. */
  reveal?: boolean
  pattern?: PatternId
  className?: string
  style?: CSSProperties
}

/** The phone frame's breakpoint, as the reference's `innerWidth < 761` and the `d:` variant. */
const PHONE = '(max-width: 760px)'

const focus = (image: MediaImage) => `${image.focalX ?? 50}% ${image.focalY ?? 50}%`

/**
 * An image frame (the reference's `.ph`): ivory placeholder on light grounds, navy on dark, and
 * the image cropped to fill around its focal point. Size the frame with a class or style. With a
 * mobile image, phones get that photo instead (art direction, ADR-0015), each around its own
 * focal point.
 */
export function Media({
  image,
  mobileImage,
  caption,
  sizes = '100vw',
  priority = false,
  reveal = false,
  pattern = 0,
  className,
  style,
}: MediaProps) {
  const art = image && mobileImage ? { image, mobile: mobileImage } : null

  return (
    <figure
      className={cx('ph', image && 'has-img', art && 'art', className)}
      style={
        art ? cssVars({ '--fp': focus(art.image), '--fp-m': focus(art.mobile) }, style) : style
      }
      data-reveal={reveal ? '' : undefined}
    >
      {art ? (
        <ArtDirected {...art} sizes={sizes} priority={priority} />
      ) : image ? (
        <Image
          src={image.url}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          style={{ objectPosition: focus(image) }}
        />
      ) : null}
      {caption ? <figcaption>{caption}</figcaption> : null}
      {reveal ? <HalftoneReveal pattern={pattern} /> : null}
    </figure>
  )
}

/** Next.js's art direction: one optimised `srcset` per photo in a `<picture>`. */
function ArtDirected({
  image,
  mobile,
  sizes,
  priority,
}: {
  image: MediaImage
  mobile: MediaImage
  sizes: string
  priority: boolean
}) {
  const common = { alt: image.alt, fill: true, sizes, priority }
  const {
    props: { srcSet: phone },
  } = getImageProps({ ...common, src: mobile.url })
  const { props } = getImageProps({ ...common, src: image.url })
  return (
    <picture>
      <source media={PHONE} srcSet={phone} sizes={sizes} />
      <img {...props} alt={image.alt} />
    </picture>
  )
}
