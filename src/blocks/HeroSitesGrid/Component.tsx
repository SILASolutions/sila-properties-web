import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import { Lens } from '@/motion/Lens'
import type { HeroSitesGridBlock as HeroSitesGridData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines, statOf } from '../content'
import { Cta } from '../Cta'
import { TitleLines } from '../HeroField/Component'
import { type BlockContext, sectionProps } from '../section-props'
import { type GridCity, sitesGrid } from './sites-grid'

function Grid({ cities, mobile }: { cities: GridCity[]; mobile: boolean }) {
  const { cols, squares, labels } = sitesGrid(cities, mobile)
  return (
    <div
      className={cx('sg', mobile ? 'mob' : 'desk')}
      style={cssVars({ '--gc': cols })}
      aria-hidden="true"
    >
      {squares.map((square, i) =>
        square.lit ? (
          <b
            key={i}
            className={cx('l', square.accent && 'o')}
            style={cssVars({ '--d': `${square.delayMs}ms` })}
          />
        ) : (
          <b key={i} />
        ),
      )}
      {mobile
        ? null
        : labels.map((label) => (
            <span key={label.name} style={{ left: label.left, top: label.top }}>
              {label.name}
            </span>
          ))}
    </div>
  )
}

/** The reference's `.hc-hero`: 1440 × 900 (390 × 720) on ink. */
export async function HeroSitesGridBlock({
  tagline,
  ctas,
  title,
  figures,
  cities,
  section,
  locale,
  isFirst,
}: HeroSitesGridData & BlockContext) {
  const text = await blockText(locale)
  const grid: GridCity[] = (cities ?? []).map((city) => ({
    name: text(city.name),
    x: city.x,
    y: city.y,
    weight: city.weight,
    accent: Boolean(city.accent),
  }))
  const caption = (figures ?? [])
    .map((figure) => {
      const stat = statOf(figure.stat)
      return stat ? `${stat.value} ${text(figure.label) || stat.label}` : null
    })
    .filter(Boolean)
    .join(' · ')

  return (
    <Section {...sectionProps(section)} className="hc-hero">
      <Grid cities={grid} mobile={false} />
      <Grid cities={grid} mobile />
      <Lens lattice="sites" />
      <div className="s">
        <div>
          <p className="s36">{text(tagline)}</p>
          {ctas?.length ? (
            <span className="btns">
              {ctas.map((item, i) => (
                <Cta key={item.id ?? i} cta={item.cta} locale={locale} />
              ))}
            </span>
          ) : null}
        </div>
      </div>
      <BlockTitle isFirst={isFirst} className="t151">
        <TitleLines lines={lines(text(title))} />
      </BlockTitle>
      {caption ? <p className="ct cap">{caption}</p> : null}
    </Section>
  )
}
