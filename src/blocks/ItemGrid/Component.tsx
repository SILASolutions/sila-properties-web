import { Media } from '@/design/primitives/Media'
import { pad2 } from '@/design/primitives/NumberedList'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import type { PatternId } from '@/motion/halftone/field'
import type { ItemGridBlock as ItemGridData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.items`: `.it` under rules, or `.ei` with a photo above. */
export async function ItemGridBlock({
  header,
  columns,
  photos,
  items,
  section,
  locale,
  isFirst,
}: ItemGridData & BlockContext) {
  const text = await blockText(locale)
  const cols = columns ?? 3
  // Photo items (`.ei`) keep their frame while a photo is still to come.
  const withPhotos = Boolean(photos) || (items ?? []).some((item) => mediaImage(item.image))
  // The design's spacing: 24 frame px under a caption, 85 under a split heading (About's values,
  // Careers' "Why SILA"; measured in M11's parity).
  const top = header?.layout === 'caption' ? 24 : header?.layout === 'none' ? 0 : 85

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div
        className={cx('items full mtv', cols === 5 && 'c5')}
        style={cssVars({ '--c': cols, '--mt': top })}
      >
        {(items ?? []).map((item, i) => {
          const key = item.id ?? String(i)
          const image = mediaImage(item.image)
          // Plain items sit straight in the grid, as the reference's `.it`.
          const body = (
            <div
              key={withPhotos ? undefined : key}
              className="it rv rl"
              style={cssVars({ '--rd': revealDelay(i) })}
            >
              {/* The item's number (decorative, as the row numbers; ADR-0003). */}
              <span className="n" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <h3 className="t32">{text(item.title)}</h3>
              {item.text ? <p className={cols >= 4 ? 'b15' : 'b18'}>{text(item.text)}</p> : null}
            </div>
          )
          if (!withPhotos) return body
          return (
            <div key={key} className="ei">
              <Media
                image={image}
                sizes={`(max-width: 760px) 100vw, ${Math.round(100 / cols)}vw`}
                reveal
                pattern={Number(item.pattern ?? 0) as PatternId}
              />
              {body}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
