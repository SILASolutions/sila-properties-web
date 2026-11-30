import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer } from '@/design/chrome/Footer'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { Button, ButtonGroup } from '@/design/primitives/Button'
import { DivisionMark } from '@/design/primitives/DivisionMark'
import { FigureGrid, FigureItem } from '@/design/primitives/FigureItem'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { NumberedList } from '@/design/primitives/NumberedList'
import { RowList } from '@/design/primitives/RowList'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { Wordmark } from '@/design/primitives/Wordmark'
import { SmartLink } from '@/design/primitives/SmartLink'
import { cssVars } from '@/lib/css-vars'
import { Field } from '@/motion/Field'
import { TileMosaic } from '@/motion/TileMosaic'
import { HorizontalStory } from '@/scroll/HorizontalStory'
import { SiteNav } from '@/scroll/SiteNav'
import { StoryPanel } from '@/scroll/StoryPanel'

import { FIGURES, FOOTER, NAV } from '../fixtures'
import { HydrationMarker } from '../HydrationMarker'
import sample from '../sample.jpg'
import { SECTIONS, STORY } from './fixtures'

export const metadata: Metadata = {
  title: 'Scroll demo',
  robots: { index: false, follow: false },
}

/**
 * M3 demo: snap per section with the horizontal story (home direction C, panels p1–p8), a tall
 * section, a short band that merges with the next, and the nav driven by the scroll system.
 * Development only, like the kitchen sink.
 */
export default function ScrollDemo() {
  if (process.env.NODE_ENV === 'production' && process.env.KITCHEN_SINK !== '1') notFound()
  const { intro, imagePair, statement, footprint, divisions, sectors, clients, contact } = STORY

  return (
    <>
      <SiteNav content={NAV} />
      <main>
        <HorizontalStory label={STORY.label}>
          <StoryPanel layout="intro" theme="ink">
            <Field pattern={0} framing="intro" />
            <div className="s">
              <div>
                <p className="s36">{intro.statement}</p>
                <ButtonGroup>
                  <Button href={intro.primary.href} variant="light">
                    {intro.primary.label}
                  </Button>
                  <Button href={intro.secondary.href} variant="ghost">
                    {intro.secondary.label}
                  </Button>
                </ButtonGroup>
              </div>
            </div>
            <h1 className="t151">
              {intro.title.map((line) => (
                <span key={line} className="line">
                  <span>{line}</span>
                </span>
              ))}
            </h1>
            <span className="scroll cap" aria-hidden="true">
              {intro.scroll}
              <i />
            </span>
          </StoryPanel>

          <StoryPanel layout="imagePair" theme="navy">
            <TileMosaic
              src={sample.src}
              edge="l"
              cols={18}
              label={imagePair.mosaic}
              className="full"
            />
            <Media
              className="inset"
              image={{ url: sample.src, alt: imagePair.inset, focalX: 70 }}
              sizes="340px"
              reveal
            />
          </StoryPanel>

          <StoryPanel layout="statement">
            <Label>{statement.label}</Label>
            <h2 className="t151">
              {statement.title[0]}
              <br />
              {statement.title[1]}
            </h2>
            <div className="b">
              <p className="b24">{statement.body}</p>
              <ArrowLink href={statement.link.href}>{statement.link.label}</ArrowLink>
            </div>
          </StoryPanel>

          <StoryPanel layout="footprint">
            <Label>{footprint.label}</Label>
            <h2 className="t78">{footprint.title}</h2>
            <p className="bd b14 m">{footprint.body}</p>
            <div className="figs4">
              {footprint.figures.map(([value, label], i) => (
                <div key={label} className="gs rv" style={cssVars({ '--rd': revealDelay(i) })}>
                  <p className="f64" data-cu="">
                    {value}
                  </p>
                  <p className="b14 m">{label}</p>
                </div>
              ))}
            </div>
          </StoryPanel>

          <StoryPanel layout="divisions">
            <Label>{divisions.label}</Label>
            <h2 className="t56">{divisions.title}</h2>
            <p className="bd b14 m">{divisions.body}</p>
            <div className="cards">
              {divisions.cards.map((card, i) => (
                <SmartLink
                  key={card.kind}
                  href={card.href}
                  className="card rv"
                  style={cssVars({ '--rd': revealDelay(i) })}
                >
                  <Media
                    image={{ url: sample.src, alt: card.caption }}
                    sizes="400px"
                    reveal
                    pattern={(i % 4) as 0 | 1 | 2 | 3}
                  />
                  <span className="mk">
                    <DivisionMark kind={card.kind} label={card.name} size="card" />
                  </span>
                  <p className="b14 m">{card.line}</p>
                  <ArrowLink>{card.link}</ArrowLink>
                </SmartLink>
              ))}
            </div>
          </StoryPanel>

          <StoryPanel layout="sectors" theme="navy">
            <Label>{sectors.label}</Label>
            <h2 className="t78">{sectors.title}</h2>
            <NumberedList items={sectors.items} columns={2} rows={6} />
            <ArrowLink href={sectors.link.href}>{sectors.link.label}</ArrowLink>
          </StoryPanel>

          <StoryPanel layout="clients">
            <Label>{clients.label}</Label>
            <h2 className="t78">{clients.title}</h2>
            <ul>
              {clients.names.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </StoryPanel>

          <StoryPanel layout="contact" theme="ink">
            <Label>{contact.label}</Label>
            <h2 className="t78">
              {contact.title[0]}
              <br />
              {contact.title[1]}
            </h2>
            <p className="bd b14 m">{contact.body}</p>
            <Button href={contact.button.href} variant="light">
              {contact.button.label}
            </Button>
            <div className="qfw" />
            <nav className="so b14" aria-label={FOOTER.socialLabel}>
              {FOOTER.social.links.map((link) => (
                <SmartLink key={link.href} className="u" href={link.href} newTab>
                  {link.label}
                </SmartLink>
              ))}
            </nav>
            <div className="wmw">
              <Wordmark />
            </div>
            <p className="cp b12">{contact.copyright}</p>
            <p className="lgp b12">
              {FOOTER.legal.map((link) => (
                <SmartLink key={link.href} href={link.href}>
                  {link.label}
                </SmartLink>
              ))}
            </p>
          </StoryPanel>
        </HorizontalStory>

        <Section theme="cotton" anchor="who" grid className="min-h-screen">
          <Label className="full">{SECTIONS.who.label}</Label>
          <h2 className="t64 col-span-12 mt-24 d:col-span-7">{SECTIONS.who.title}</h2>
          <div className="col-span-12 mt-24 flex flex-col items-start gap-24 d:col-span-5 d:col-start-8">
            <p className="b24">{SECTIONS.who.body}</p>
            <ArrowLink href="#cta">{SECTIONS.who.jump}</ArrowLink>
          </div>
        </Section>

        <Section theme="navy" anchor="tall" grid>
          <Label className="full">{SECTIONS.tall.label}</Label>
          <h2 className="t64 full mt-24">{SECTIONS.tall.title}</h2>
          <RowList className="mt-72" rows={SECTIONS.tall.rows} />
        </Section>

        <Section theme="ink" anchor="cta" spacingTop={72} spacingBottom={72} grid>
          <p className="t48 col-span-12 d:col-span-8">{SECTIONS.cta.title}</p>
          <p className="b14 m col-span-12 mt-24 d:col-span-6">{SECTIONS.cta.body}</p>
        </Section>

        <Section theme="cotton" anchor="figures" grid className="min-h-screen">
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
