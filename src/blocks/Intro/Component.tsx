import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { OptionCards } from '@/motion/diagrams/OptionCards'
import type { IntroBlock as IntroData } from '@/payload-types'

import { reveal } from '../BlockHeader'
import { blockText } from '../block-text'
import { statOf } from '../content'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.intro`: lead across ten columns, body under it to the right. */
export async function IntroBlock({
  label,
  lead,
  body,
  extra,
  figures,
  options,
  section,
  locale,
}: IntroData & BlockContext) {
  const text = await blockText(locale)

  return (
    <Section {...sectionProps(section)} grid className="intro">
      {label ? <Label>{text(label)}</Label> : null}
      <p {...reveal(0)} className="lead t48 lead48 rv">
        <HeadlineText text={text(lead)} />
      </p>
      {body ? (
        <p {...reveal(1)} className="bd b14 m rv">
          {text(body)}
        </p>
      ) : null}
      {extra === 'figures' && figures?.length ? (
        <FigureGrid columns={2} className="full w4 mtv" style={cssVars({ '--mt': 39, '--mm': 24 })}>
          {figures.map((figure, i) => {
            const stat = statOf(figure.stat)
            return (
              <FigureItem
                key={figure.id ?? i}
                value={stat?.value ?? text(figure.value)}
                label={text(figure.label)}
                size="f64"
                countUp={stat ? (stat.countable ?? undefined) : undefined}
              />
            )
          })}
        </FigureGrid>
      ) : null}
      {extra === 'options' && options?.length ? (
        <OptionCards
          options={options.map((option) => ({
            title: text(option.title),
            text: text(option.text),
            icon: option.icon ?? 'with',
          }))}
        />
      ) : null}
    </Section>
  )
}
