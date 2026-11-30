import { Label } from '@/design/primitives/Label'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { ValueGlyph } from '@/motion/diagrams/ValueGlyph'
import type { FeatureFM360Block as FeatureData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.fm360`: a giant title and caption left; the glyph, copy and link right. */
export async function FeatureFM360Block({
  label,
  title,
  caption,
  glyph,
  text: copy,
  cta,
  section,
  locale,
  isFirst,
}: FeatureData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className="fm360">
      {label ? <Label>{text(label)}</Label> : null}
      <div className="h">
        <BlockTitle
          isFirst={isFirst}
          className="t151 rv"
          style={cssVars({ '--rd': revealDelay(0) })}
        >
          {text(title)}
        </BlockTitle>
        {caption ? <p className="cap m">{text(caption)}</p> : null}
      </div>
      <div className="r">
        <span className="dg">
          <ValueGlyph name={glyph ?? 'Focus'} />
        </span>
        {copy ? <p className="b24">{text(copy)}</p> : null}
        <Cta cta={cta} locale={locale} variant="arrow" />
      </div>
    </Section>
  )
}
