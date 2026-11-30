import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer } from '@/design/chrome/Footer'
import { MobileMenu } from '@/design/chrome/MobileMenu'
import { Nav } from '@/design/chrome/Nav'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { Button, ButtonGroup } from '@/design/primitives/Button'
import { DivisionMark, type MarkSize } from '@/design/primitives/DivisionMark'
import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { Grid12 } from '@/design/primitives/Grid12'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { NumberedList } from '@/design/primitives/NumberedList'
import { RowList } from '@/design/primitives/RowList'
import { Rule } from '@/design/primitives/Rule'
import { Section, type SectionTheme } from '@/design/primitives/Section'
import { Wordmark } from '@/design/primitives/Wordmark'

import {
  BUTTONS,
  DIVISIONS,
  FIGURES,
  FOOTER,
  LABELS,
  MEDIA_CAPTIONS,
  NAV,
  ROWS,
  SECTORS,
  TYPE_LADDER,
} from './fixtures'
import { HydrationMarker } from './HydrationMarker'
import { MotionSection } from './MotionSection'
import { Heading, mt, stack, THEMES, ThemeBand } from './parts'

export const metadata: Metadata = {
  title: 'Kitchen sink',
  robots: { index: false, follow: false },
}

const MARK_SIZES: MarkSize[] = ['hero', 'card', 'row']

/**
 * Every design primitive, type class and motion effect in the three section themes (M1, M2).
 * Development only: production builds answer 404 unless built with KITCHEN_SINK=1. Open it at 1440×900 and 390×844 to check both frames.
 */
export default function KitchenSink() {
  // KITCHEN_SINK=1 at build time keeps it in a production build, to measure performance and
  // memory on optimised code. Never set it on Vercel.
  if (process.env.NODE_ENV === 'production' && process.env.KITCHEN_SINK !== '1') notFound()

  return (
    // A long reference sheet, not a page: it scrolls freely (snapping is shown at ./scroll).
    <main data-snap-page="off">
      {/* The nav as it sits on a dark hero, as on the reference's About page. */}
      <div className="dark relative h-[220px]" data-parity="nav">
        <Nav content={NAV} tone="dark" layout="inline" currentPath="/about" />
        <Grid12 className="absolute inset-x-0 bottom-0 pb-24">
          <Label className="full">{'Kitchen sink · M1 design system'}</Label>
        </Grid12>
      </div>

      <Heading title="Nav states" />
      <NavFrame theme="cotton" caption="Light tone, transparent" />
      <NavFrame theme="cotton" caption="Light tone, solid" solid />
      <NavFrame theme="ink" caption="Dark tone, solid" solid />

      <Heading title="Mobile menu (open)" />
      <Section theme="cotton" spacingTop={72} spacingBottom={72}>
        {/* The 390 × 844 frame, as the menu fills the phone screen. */}
        <div className="relative h-[844px] w-[390px] max-w-full" data-parity="menu">
          <MobileMenu content={NAV.mobileMenu} home={NAV.home} open preview />
        </div>
      </Section>

      {/*
       * The bands marked data-parity are copied into the reference page by the visual test, so
       * they use only the reference's class names and inline frame-unit styles, no utilities.
       */}
      <Heading title="Type ladder" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme} parity={theme === 'cotton' ? 'type' : undefined}>
          {TYPE_LADDER.map(({ cls, text }) => (
            <div key={cls} className="full" style={mt(24)}>
              <p className="cap m">{cls}</p>
              <p className={cls}>{text}</p>
            </div>
          ))}
        </ThemeBand>
      ))}

      <Heading title="Labels, buttons and links" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme} parity={theme === 'cotton' ? 'buttons' : undefined}>
          <div className="full" style={stack(24)}>
            <Label>{LABELS.plain}</Label>
            <Label index={LABELS.indexed.index}>{LABELS.indexed.text}</Label>
            <ButtonGroup>
              {theme === 'cotton' ? (
                <Button href="/contact">{BUTTONS.primary}</Button>
              ) : (
                <>
                  <Button href="/contact" variant="light">
                    {BUTTONS.primary}
                  </Button>
                  <Button href="/contact" variant="ghost">
                    {BUTTONS.secondary}
                  </Button>
                </>
              )}
              <Button type="button">{BUTTONS.secondary}</Button>
            </ButtonGroup>
            <ArrowLink href="/services/facilities">{BUTTONS.arrow}</ArrowLink>
          </div>
        </ThemeBand>
      ))}

      <Heading title="Rules" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <div className="full flex flex-col gap-24">
            <p className="cap m">{'Rule'}</p>
            <Rule />
            <p className="cap m">{'Rule strong'}</p>
            <Rule strong />
          </div>
        </ThemeBand>
      ))}

      <Heading title="Numbered list, rows and figures" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme} parity={theme === 'cotton' ? 'lists' : undefined}>
          <NumberedList className="full" items={SECTORS} columns={2} />
          <NumberedList className="full" style={mt(48)} items={SECTORS.slice(0, 2)} size="t40" />
          <RowList style={mt(48)} rows={ROWS} />
          <RowList style={mt(48)} rows={ROWS.slice(0, 1)} />
          <FigureGrid className="full" style={mt(48)}>
            {FIGURES.map((figure) => (
              <FigureItem key={figure.label} value={figure.value} label={figure.label} />
            ))}
          </FigureGrid>
        </ThemeBand>
      ))}

      <Heading title="Wordmarks and division marks" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <div className="full col-span-12 d:col-span-6">
            <Wordmark label={NAV.home.label} />
          </div>
          <div className="full mt-48 w-[320px]">
            <Wordmark variant="stacked" label={NAV.home.label} />
          </div>
          {MARK_SIZES.map((size) => (
            <div key={size} className="full mt-48 flex flex-wrap items-start gap-48">
              <p className="cap m w-full">{`DivisionMark size="${size}"`}</p>
              {DIVISIONS.map((division) => (
                <DivisionMark
                  key={division.kind}
                  kind={division.kind}
                  label={division.label}
                  size={size}
                />
              ))}
            </div>
          ))}
        </ThemeBand>
      ))}

      <Heading title="Media placeholders" />
      {THEMES.map((theme) => (
        <ThemeBand key={theme} theme={theme}>
          <Media className="col-span-12 h-300 d:col-span-8 d:h-420" caption={MEDIA_CAPTIONS.wide} />
          <Media
            className="col-span-6 mt-24 aspect-[253/316] d:col-span-2 d:mt-0"
            caption={MEDIA_CAPTIONS.portrait}
          />
        </ThemeBand>
      ))}

      <Heading title="Grid12 and section spacing" />
      <Section theme="cotton" spacingTop={72} spacingBottom={72} grid>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="h-120 border-x border-rule">
            <p className="cap m p-8">{String(i + 1)}</p>
          </div>
        ))}
      </Section>
      {([72, 96, 150] as const).map((space, i) => (
        <Section key={space} theme={THEMES[i % 3]} spacingTop={space} spacingBottom={space} grid>
          <Label className="full">{`spacingTop / spacingBottom = ${space} (72 on the 390 frame)`}</Label>
        </Section>
      ))}

      <MotionSection />

      <Footer content={FOOTER} />
      <HydrationMarker />
    </main>
  )
}

function NavFrame({
  theme,
  caption,
  solid = false,
}: {
  theme: SectionTheme
  caption: string
  solid?: boolean
}) {
  return (
    <Section theme={theme} spacingTop={72} spacingBottom={72}>
      <Grid12>
        <p className="cap m full">{caption}</p>
      </Grid12>
      <div className="relative mt-16 h-[72px]">
        <Nav
          content={NAV}
          tone={theme === 'cotton' ? 'light' : 'dark'}
          solid={solid}
          layout="inline"
          currentPath="/services/facilities"
        />
      </div>
    </Section>
  )
}
