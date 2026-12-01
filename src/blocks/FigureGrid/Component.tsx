import { isDarkTheme } from '@/design/sections'
import { FigureGrid, FigureItem, type FigureSize } from '@/design/primitives/FigureItem'
import { Section } from '@/design/primitives/Section'
import { cx } from '@/lib/cx'
import { Meter } from '@/motion/diagrams/Meter'
import { Field } from '@/motion/Field'
import type { PatternId } from '@/motion/halftone/field'
import type { FigureGridBlock as FigureGridData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { resolveFigure } from '../figures'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's figures band: the heading, then `.figs` in columns, optional meters. */
export async function FigureGridBlock({
  header,
  columns,
  size,
  smallOnPhones,
  pattern,
  items,
  section,
  locale,
  isFirst,
}: FigureGridData & BlockContext) {
  const text = await blockText(locale)
  const settings = sectionProps(section)
  const withField = pattern && pattern !== 'none'
  const figureSize = (size ?? 'f96') as FigureSize

  return (
    <Section {...settings} grid className={cx(headerClass(header), 'fgs', withField && 'fband')}>
      {withField ? (
        <Field
          pattern={Number(pattern) as PatternId}
          framing="results"
          colour={isDarkTheme(settings.theme) ? 'limestone' : 'burgundy'}
        />
      ) : null}
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <FigureGrid columns={columns ?? 3} className="full">
        {(items ?? []).map((item, i) => {
          const figure = resolveFigure(item, text, i)
          if (!figure) return null
          return (
            <FigureItem
              key={figure.key}
              value={figure.value}
              label={figure.label}
              size={item.compact && figureSize === 'f104' ? 'f92' : figureSize}
              valueClassName={smallOnPhones ? 'mf40' : undefined}
              countUp={figure.countUp}
            >
              {item.meter?.show ? (
                <Meter
                  value={item.meter.value ?? 0}
                  range={item.meter.range ?? undefined}
                  delayMs={i * 150}
                />
              ) : null}
            </FigureItem>
          )
        })}
      </FigureGrid>
    </Section>
  )
}
