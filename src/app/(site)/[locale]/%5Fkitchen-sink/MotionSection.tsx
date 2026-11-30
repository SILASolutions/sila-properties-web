import Link from 'next/link'

import { ArrowLink } from '@/design/primitives/ArrowLink'
import { ButtonGroup } from '@/design/primitives/Button'
import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { Grid12 } from '@/design/primitives/Grid12'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { Meter } from '@/motion/diagrams/Meter'
import { Timeline } from '@/motion/diagrams/Timeline'
import { Field } from '@/motion/Field'
import type { PatternId } from '@/motion/halftone/field'
import { TileMosaic } from '@/motion/TileMosaic'

import { HERO, IMAGE_ALT, MILESTONES, RESULTS } from './motion-fixtures'
import { Heading, mt, THEMES, ThemeBand } from './parts'
import { ReplayPreloader } from './ReplayPreloader'
import sample from './sample.jpg'

const PATTERNS: PatternId[] = [0, 1, 2, 3]

/** The motion engine: every effect, in all three themes where they apply. */
export function MotionSection() {
  return (
    <>
      <Heading title="Motion" />
      <Section theme="limestone" spacingTop={80} spacingBottom={80} grid>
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

      {/* Field: an inner-page hero (pattern 0). */}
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
      <Section theme="burgundy" spacingTop={80} spacingBottom={80} grid>
        <p className="cap m full">{'Field patterns 0–3 (intro framing)'}</p>
        {PATTERNS.map((pattern) => (
          <div
            key={pattern}
            className="relative col-span-12 mt-24 h-300 overflow-hidden border border-rule-dark d:col-span-3"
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
      <Section theme="limestone" spacingTop="none" spacingBottom={80}>
        <TileMosaic src={sample.src} edge="r" label={IMAGE_ALT} className="imgb" />
      </Section>
      <Section theme="limestone" spacingTop="none" spacingBottom={80} grid>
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

      <Heading title="Timeline" />
      {(['burgundy', 'limestone'] as const).map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <Timeline milestones={MILESTONES} />
        </ThemeBand>
      ))}
    </>
  )
}
