import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer } from '@/design/chrome/Footer'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { Label } from '@/design/primitives/Label'
import { RowList } from '@/design/primitives/RowList'
import { Section, type SectionTheme } from '@/design/primitives/Section'
import { HorizontalStory } from '@/scroll/HorizontalStory'
import { SiteNav } from '@/scroll/SiteNav'

import { FIGURES, FOOTER, NAV } from '../fixtures'
import { HydrationMarker } from '../HydrationMarker'
import { SECTIONS, STORY } from './fixtures'

export const metadata: Metadata = {
  title: 'Scroll demo',
  robots: { index: false, follow: false },
}

const PANEL_THEMES: SectionTheme[] = ['burgundy', 'limestone', 'ivory']

/**
 * The scroll engine's demo: snap per section with a sideways story (eight panels, one a screen,
 * laid out as a sideways page lays out its sections), a tall section, a short band that merges
 * with the next, and the nav driven by the scroll system. Development only, like the kitchen
 * sink. Pages scroll natively unless Site Settings turns snapping on.
 */
export default function ScrollDemo() {
  if (process.env.NODE_ENV === 'production' && process.env.KITCHEN_SINK !== '1') notFound()

  return (
    <>
      <SiteNav content={NAV} />
      <main>
        <HorizontalStory label={STORY.label} className="sideways" pointer="fine">
          {STORY.panels.map((panel, i) => {
            const Heading = i === 0 ? 'h1' : 'h2'
            return (
              <Section key={i} theme={PANEL_THEMES[i % PANEL_THEMES.length]} grid>
                <Label className="full">{panel.label}</Label>
                <Heading className="t104 full mt-24">
                  {panel.title.map((line) => (
                    <span key={line} className="line">
                      <span>{line}</span>
                    </span>
                  ))}
                </Heading>
              </Section>
            )
          })}
        </HorizontalStory>

        <Section theme="limestone" anchor="who" grid className="min-h-screen">
          <Label className="full">{SECTIONS.who.label}</Label>
          <h2 className="t64 col-span-12 mt-24 d:col-span-7">{SECTIONS.who.title}</h2>
          <div className="col-span-12 mt-24 flex flex-col items-start gap-24 d:col-span-5 d:col-start-8">
            <p className="b24">{SECTIONS.who.body}</p>
            <ArrowLink href="#cta">{SECTIONS.who.jump}</ArrowLink>
          </div>
        </Section>

        <Section theme="burgundy" anchor="tall" grid>
          <Label className="full">{SECTIONS.tall.label}</Label>
          <h2 className="t64 full mt-24">{SECTIONS.tall.title}</h2>
          <RowList className="mt-72" rows={SECTIONS.tall.rows} />
        </Section>

        <Section theme="burgundy" anchor="cta" spacingTop={80} spacingBottom={80} grid>
          <p className="t48 col-span-12 d:col-span-8">{SECTIONS.cta.title}</p>
          <p className="b14 m col-span-12 mt-24 d:col-span-6">{SECTIONS.cta.body}</p>
        </Section>

        <Section theme="limestone" anchor="figures" grid className="min-h-screen">
          <Label className="full">{SECTIONS.figures.label}</Label>
          <h2 className="t64 full mt-24">{SECTIONS.figures.title}</h2>
          <FigureGrid className="full mt-72">
            {FIGURES.map((figure) => (
              <FigureItem key={figure.label} value={figure.value} label={figure.label} />
            ))}
          </FigureGrid>
        </Section>
      </main>
      <Footer content={FOOTER} />
      <HydrationMarker />
    </>
  )
}
