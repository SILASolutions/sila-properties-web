import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { CountedSquares } from '@/motion/CountedSquares'
import type { PatternId } from '@/motion/halftone/field'
import type { CountedFiguresBlock as CountedFiguresData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { mediaImage } from '../content'
import { resolveFigure } from '../figures'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.fdn`: the photo on six columns, figures with counted squares on five. */
export async function CountedFiguresBlock({
  header,
  image,
  pattern,
  figures,
  section,
  locale,
  isFirst,
}: CountedFiguresData & BlockContext) {
  const text = await blockText(locale)

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="fdn mtv" style={cssVars({ '--mt': 72, '--mm': 40 })}>
        <Media
          image={mediaImage(image)}
          sizes="(max-width: 760px) 100vw, 50vw"
          reveal
          pattern={Number(pattern ?? 0) as PatternId}
        />
        <FigureGrid columns={1}>
          {(figures ?? []).map((item, i) => {
            const figure = resolveFigure(item, text, i)
            if (!figure) return null
            return (
              <FigureItem
                key={figure.key}
                value={figure.value}
                label={figure.label}
                size="f120"
                countUp={figure.countUp}
              >
                <CountedSquares
                  count={item.squares}
                  columns={item.columns ?? 24}
                  columnsMobile={item.columnsMobile ?? 20}
                  accent={item.accent ?? true}
                  className="mtv"
                  style={cssVars({ '--mt': 28, '--mm': 16 })}
                />
                {item.unit ? (
                  <p className="cap m" style={{ marginTop: '10px' }}>
                    {text(item.unit)}
                  </p>
                ) : null}
              </FigureItem>
            )
          })}
        </FigureGrid>
      </div>
    </Section>
  )
}
