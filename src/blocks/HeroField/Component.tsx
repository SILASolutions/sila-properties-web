import { isDarkTheme } from '@/design/sections'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { cx } from '@/lib/cx'
import { Field } from '@/motion/Field'
import type { PatternId } from '@/motion/halftone/field'
import type { HeroFieldBlock as HeroFieldData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines } from '../content'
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

/** An inner page's hero: label, short line and the title in lines, over the pattern field. */
export async function HeroFieldBlock({
  label,
  sub,
  title,
  pattern,
  wide,
  smallOnPhones,
  section,
  locale,
  isFirst,
}: HeroFieldData & BlockContext) {
  const text = await blockText(locale)
  const settings = sectionProps(section)

  return (
    <Section {...settings} className="hero">
      <Field
        pattern={Number(pattern ?? 0) as PatternId}
        colour={isDarkTheme(settings.theme) ? 'limestone' : 'burgundy'}
      />
      {label ? <Label>{text(label)}</Label> : null}
      {sub ? <p className="sub">{text(sub)}</p> : null}
      <BlockTitle isFirst={isFirst} className={cx('t104', wide && 'wide', smallOnPhones && 't44m')}>
        <TitleLines lines={lines(text(title))} />
      </BlockTitle>
    </Section>
  )
}
