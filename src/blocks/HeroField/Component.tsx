import { DivisionMark } from '@/design/primitives/DivisionMark'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { cx } from '@/lib/cx'
import { Field } from '@/motion/Field'
import type { PatternId } from '@/motion/halftone/field'
import type { HeroFieldBlock as HeroFieldData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { divisionOf, lines } from '../content'
import { type BlockContext, sectionProps } from '../section-props'

/** Title lines that rise into place on page entry (the reference's `.line` spans). */
export function TitleLines({ lines: parts }: { lines: string[] }) {
  return parts.map((line, i) => (
    <span key={i} className="line">
      <span>
        <HeadlineText text={line} />
      </span>
    </span>
  ))
}

/**
 * The reference's `.hero`: 1440 × 760 (390 × 600), the pattern field to the right.
 *
 * With a division chosen, its logo is the headline (ADR-0028): the brand never retypes a logo,
 * and the reference's small mark above a typed name did. The title stays as the heading's words,
 * hidden, for search engines and screen readers.
 */
export async function HeroFieldBlock({
  label,
  sub,
  title,
  division,
  pattern,
  wide,
  smallOnPhones,
  section,
  locale,
  isFirst,
}: HeroFieldData & BlockContext) {
  const text = await blockText(locale)
  const settings = sectionProps(section)
  const mark = divisionOf(division)

  return (
    <Section {...settings} className="hero">
      <Field
        pattern={Number(pattern ?? 0) as PatternId}
        colour={settings.theme === 'cotton' ? 'ink' : 'cotton'}
      />
      {label ? <Label>{text(label)}</Label> : null}
      {sub ? <p className="sub">{text(sub)}</p> : null}
      {mark ? (
        <BlockTitle isFirst={isFirst} className="t104 logo">
          <span className="visually-hidden">{text(title)}</span>
          <span className="line">
            <span>
              <DivisionMark kind={mark.mark} label={mark.markLabel} size="title" decorative />
            </span>
          </span>
        </BlockTitle>
      ) : (
        <BlockTitle
          isFirst={isFirst}
          className={cx('t104', wide && 'wide', smallOnPhones && 't44m')}
        >
          <TitleLines lines={lines(text(title))} />
        </BlockTitle>
      )}
    </Section>
  )
}
