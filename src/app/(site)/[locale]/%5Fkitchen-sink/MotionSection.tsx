import Link from 'next/link'

import { ArrowLink } from '@/design/primitives/ArrowLink'
import { ButtonGroup } from '@/design/primitives/Button'
import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { Grid12 } from '@/design/primitives/Grid12'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { RowList } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { CountedSquares } from '@/motion/CountedSquares'
import { CompositionSquares } from '@/motion/diagrams/CompositionSquares'
import { Cycle } from '@/motion/diagrams/Cycle'
import { Meter } from '@/motion/diagrams/Meter'
import { Model4M } from '@/motion/diagrams/Model4M'
import { OptionCards } from '@/motion/diagrams/OptionCards'
import { OutputModel } from '@/motion/diagrams/OutputModel'
import { PriceScale } from '@/motion/diagrams/PriceScale'
import { StepPath } from '@/motion/diagrams/StepPath'
import { Timeline } from '@/motion/diagrams/Timeline'
import { Field } from '@/motion/Field'
import type { PatternId } from '@/motion/halftone/field'
import { TileMosaic } from '@/motion/TileMosaic'

import { FIGURES } from './fixtures'
import {
  COMPOSITION,
  COUNTED,
  CYCLE,
  HERO,
  IMAGE_ALT,
  MILESTONES,
  MODEL_4M,
  OPTIONS,
  OUTPUT_MODEL,
  PATH,
  PRICE_ROW,
  RESULTS,
} from './motion-fixtures'
import { Heading, mt, THEMES, ThemeBand } from './parts'
import { ReplayPreloader } from './ReplayPreloader'
import sample from './sample.jpg'

const PATTERNS: PatternId[] = [0, 1, 2, 3]

/** The M2 motion engine: every effect and diagram, in all three themes where they apply. */
export function MotionSection() {
  return (
    <>
      <Heading title="Motion" />
      <Section theme="cotton" spacingTop={72} spacingBottom={72} grid>
        <p className="b14 m full">
          {
            'Tiers: full animates everything; lite draws fields once, halves the tiles and fades the veil; off (?still or reduced motion) shows final states. The veil plays on links to other pages.'
          }
        </p>
        <ButtonGroup className="full mt-24">
          <ArrowLink href="?motion=full">{'Tier full'}</ArrowLink>
          <ArrowLink href="?motion=lite">{'Tier lite'}</ArrowLink>
          <ArrowLink href="?still">{'Tier off (?still)'}</ArrowLink>
          <ArrowLink href="/">{'Veil: go to the home page'}</ArrowLink>
        </ButtonGroup>
        <div className="full mt-24 flex flex-wrap items-center gap-24">
          <ReplayPreloader label="Replay the preloader" />
          {/* Without the veil: the e2e memory test leaves this page for the home page and back. */}
          <Link className="al" href="/" data-no-veil="" data-ks="to-home">
            {'Home (no veil)'}
            <i aria-hidden="true" />
          </Link>
        </div>
      </Section>

      {/* Field: an inner-page hero, as on the reference's About page (pattern 0). */}
      <div className="dark relative h-600 overflow-hidden d:h-760" data-ks="field-hero">
        <Field pattern={0} />
        <Label className="absolute top-96 left-[var(--m)] d:top-180">{HERO.label}</Label>
        <p className="s36 absolute top-121 left-[var(--m)] w-350 d:top-180 d:left-963 d:w-437">
          {HERO.sub}
        </p>
        <h1 className="t104 absolute bottom-32 left-[var(--m)] max-w-350 d:bottom-48 d:max-w-1080">
          {HERO.title.map((line) => (
            <span key={line} className="line">
              <span>{line}</span>
            </span>
          ))}
        </h1>
      </div>

      {/* Field: the four patterns, intro framing. */}
      <Section theme="ink" spacingTop={72} spacingBottom={72} grid>
        <p className="cap m full">{'Field patterns 0–3 (intro framing)'}</p>
        {PATTERNS.map((pattern) => (
          <div
            key={pattern}
            className="relative col-span-12 mt-24 h-300 overflow-hidden border border-c-rule d:col-span-3"
          >
            <Field pattern={pattern} framing="intro" />
            <p className="cap m absolute top-12 left-12">{`pattern ${pattern}`}</p>
          </div>
        ))}
      </Section>

      {/* Field: the results band, with meters under the figures. */}
      <section
        className="dark relative overflow-hidden ptv pbv"
        style={{ ['--pt' as string]: 150, ['--pb' as string]: 150 }}
      >
        <Field pattern={1} framing="results" />
        <Grid12 className="relative">
          <Label className="full">{'Results (results framing, meters, count-up)'}</Label>
          <FigureGrid className="full" style={mt(84)}>
            {RESULTS.map((result) => (
              <FigureItem
                key={result.label}
                value={result.value}
                label={result.label}
                size={result.value.includes(' to ') ? 'f92' : 'f104'}
              >
                <Meter value={result.meter} range={result.range} delayMs={result.delay} />
              </FigureItem>
            ))}
          </FigureGrid>
        </Grid12>
      </section>

      <Heading title="Halftone image reveal" />
      {THEMES.map((theme, i) => (
        <ThemeBand key={theme} theme={theme}>
          {[0, 1].map((n) => (
            <Media
              key={n}
              className="col-span-12 h-260 d:col-span-6 d:h-420"
              style={mt(24)}
              image={{ url: sample.src, alt: IMAGE_ALT }}
              sizes="(min-width: 761px) 50vw, 100vw"
              reveal
              pattern={PATTERNS[(i * 2 + n) % 4]}
            />
          ))}
        </ThemeBand>
      ))}

      <Heading title="Tile mosaic" />
      <Section theme="cotton" spacingTop="none" spacingBottom={72}>
        <TileMosaic src={sample.src} edge="r" label={IMAGE_ALT} className="imgb" />
      </Section>
      <Section theme="cotton" spacingTop="none" spacingBottom={72} grid>
        <TileMosaic
          src={sample.src}
          edge="l"
          cols={18}
          label={IMAGE_ALT}
          className="col-span-12 h-300 d:col-span-8 d:h-420"
        />
        <TileMosaic
          src={sample.src}
          edge="b"
          cols={9}
          label={IMAGE_ALT}
          className="col-span-12 mt-24 aspect-square d:col-span-4 d:mt-0"
        />
      </Section>

      <Heading title="Counted squares and count-up" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <FigureGrid className="full" columns={2}>
            <FigureItem value={COUNTED.value} label={COUNTED.label} size="f120">
              <CountedSquares
                count={COUNTED.squares}
                columns={24}
                columnsMobile={20}
                accent
                className="mtv"
                style={{ ['--mt' as string]: 28, ['--mm' as string]: 16 }}
              />
              <p className="cap m" style={{ marginTop: 10 }}>
                {COUNTED.unit}
              </p>
            </FigureItem>
            <FigureItem value={FIGURES[0]!.value} label={FIGURES[0]!.label} size="f120" />
          </FigureGrid>
        </ThemeBand>
      ))}

      <Heading title="Diagrams" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <p className="cap m full" style={mt(48)}>
            {'Cycle'}
          </p>
          <Cycle steps={CYCLE} />
          <p className="cap m full" style={mt(96)}>
            {'OutputModel'}
          </p>
          <OutputModel
            steps={OUTPUT_MODEL.steps}
            outcome={OUTPUT_MODEL.outcome}
            label={OUTPUT_MODEL.label}
          />
          <p className="cap m full" style={mt(96)}>
            {'StepPath'}
          </p>
          <StepPath
            steps={PATH.steps}
            highlight={PATH.highlight}
            label={PATH.label}
            className="mtv"
            style={{ ['--mt' as string]: 24, ['--mm' as string]: 24 }}
          />
          <p className="cap m full" style={mt(96)}>
            {'Model4M · CompositionSquares'}
          </p>
          <div className="col-span-12 mt-24 d:col-span-5">
            <Model4M cells={MODEL_4M.cells} label={MODEL_4M.label} />
          </div>
          <div className="col-span-12 mt-24 d:col-span-5 d:col-start-8">
            <CompositionSquares segments={COMPOSITION.segments}>
              <p className="t32">{COMPOSITION.title}</p>
            </CompositionSquares>
          </div>
          <p className="cap m full" style={mt(96)}>
            {'OptionCards'}
          </p>
          <OptionCards options={OPTIONS} />
          <p className="cap m full" style={mt(96)}>
            {'PriceScale (in a row)'}
          </p>
          <RowList
            style={mt(24)}
            rows={[
              {
                title: PRICE_ROW.title,
                text: PRICE_ROW.text,
                attachment: <PriceScale from={PRICE_ROW.from} to={PRICE_ROW.to} />,
              },
            ]}
          />
        </ThemeBand>
      ))}

      <Heading title="Timeline" />
      {(['navy', 'cotton'] as const).map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <Timeline milestones={MILESTONES} />
        </ThemeBand>
      ))}
    </>
  )
}
