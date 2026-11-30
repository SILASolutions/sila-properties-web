import { Fragment } from 'react'

import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import { hash } from '@/motion/halftone/util'
import type { HeroMosaicBlock as HeroMosaicData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines, mediaImage } from '../content'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/*
 * The reference's mosaic: 8 × 5 squares on the 1440 frame, 4 × 7 on phones. The headline box
 * covers squares 16–19, 24–27 and 32–35; solid squares sit at fixed places. Phones show the
 * first 16 squares, which are the same on both.
 */
const CELLS = 40
const HEADLINE = new Set([16, 17, 18, 19, 24, 25, 26, 27, 32, 33, 34, 35])
const SOLIDS: Partial<Record<number, string>> = { 3: 'so-o', 11: 'so-n', 22: 'so-i', 29: 'so-n' }
const PHONE_CELLS = 16

/** The reference's `.hb-hero`: the mosaic grid with the headline box at columns 1–4. */
export async function HeroMosaicBlock({
  tagline,
  title,
  cta,
  tiles,
  section,
  locale,
  isFirst,
}: HeroMosaicData & BlockContext) {
  const text = await blockText(locale)
  const photos = (tiles ?? []).map((tile) => mediaImage(tile.image)).filter(Boolean)
  const cells = Array.from({ length: CELLS }, (_, i) => i).filter((i) => !HEADLINE.has(i))
  const photoIndex = new Map(
    cells.filter((i) => !SOLIDS[i]).map((i, k) => [i, photos.length ? k % photos.length : -1]),
  )

  return (
    <Section {...sectionProps(section)} className="hb-hero">
      <div className="pm" data-fx="">
        <div className="hl">
          <p className="t">{text(tagline)}</p>
          <div>
            <BlockTitle isFirst={isFirst} className="t104">
              {lines(text(title)).map((line, i) => (
                <Fragment key={i}>
                  {i ? <br /> : null}
                  <HeadlineText text={line} />
                </Fragment>
              ))}
            </BlockTitle>
            {cta?.label ? (
              <Cta cta={cta} locale={locale} style={{ marginTop: 'calc(24 * var(--k))' }} />
            ) : null}
          </div>
        </div>
        {cells.map((i) => {
          const style = cssVars({ '--d': `${(hash(i, 2) * 700 + (i % 8) * 40) | 0}ms` })
          const phoneHidden = cells.indexOf(i) >= PHONE_CELLS && 'dsk'
          const solid = SOLIDS[i]
          if (solid) return <div key={i} className={cx(solid, phoneHidden)} style={style} />
          const photo = photos[photoIndex.get(i) ?? -1] ?? null
          return (
            <Media
              key={i}
              image={photo}
              className={cx('ph-c', phoneHidden)}
              style={style}
              sizes="(max-width: 760px) 25vw, 12vw"
            />
          )
        })}
      </div>
    </Section>
  )
}
