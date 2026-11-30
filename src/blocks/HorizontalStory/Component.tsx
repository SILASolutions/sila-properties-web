import { Fragment, type ReactNode } from 'react'

import { ArrowLink } from '@/design/primitives/ArrowLink'
import { DivisionMark } from '@/design/primitives/DivisionMark'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { NumberedList } from '@/design/primitives/NumberedList'
import { revealDelay } from '@/design/primitives/RowList'
import { SmartLink } from '@/design/primitives/SmartLink'
import { Wordmark } from '@/design/primitives/Wordmark'
import type { Locale } from '@/i18n/config'
import { footerContent } from '@/lib/chrome-content'
import { getCollection, getGlobal } from '@/lib/cms'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import { hrefFor } from '@/lib/links'
import { countable } from '@/motion/count-up'
import { Field } from '@/motion/Field'
import type { PatternId } from '@/motion/halftone/field'
import { TileMosaic } from '@/motion/TileMosaic'
import type { Division, Form, HorizontalStoryBlock as StoryData } from '@/payload-types'
import { HorizontalStory } from '@/scroll/HorizontalStory'
import { editIdOf } from '@/visual-editor/sections'
import { StoryPanel } from '@/scroll/StoryPanel'

import { type BlockText, blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { doc, focalOf, lines, mediaImage, statOf } from '../content'
import { Cta } from '../Cta'
import { EnquiryForm, type FormContext, formContext } from '../EnquiryBand/EnquiryForm'
import { TitleLines } from '../HeroField/Component'
import type { BlockContext } from '../section-props'

type Panel = NonNullable<StoryData['panels']>[number]
type PanelOf<T extends Panel['blockType']> = Extract<Panel, { blockType: T }>

/** Data some panels read from collections and globals, loaded once for the story. */
type Shared = {
  scroll: string
  divisions: Division[]
  sectors: string[]
  clients: string[]
  footer: Awaited<ReturnType<typeof footerContent>> | null
  /** The contact panel's quick form, with what it needs (M8). */
  contactForm: { form: Form; context: FormContext } | null
}

/** A title broken where the editor broke it; each line is its own span, so phones can run the
 * lines together with a space between them (story.css). */
const BrTitle = ({ text, className }: { text: string; className: string }) => (
  <h2 className={className}>
    {lines(text).map((line, i) => (
      <Fragment key={i}>
        {i ? <br /> : null}
        <span className="tl">
          <HeadlineText text={line} />
        </span>
      </Fragment>
    ))}
  </h2>
)

const widthStyle = (width?: number | null) =>
  width ? { className: 'pw', style: cssVars({ '--pw': width }) } : {}

function PanelFrame({ panel, children }: { panel: Panel; children: ReactNode }) {
  const layout = {
    storyIntro: 'intro',
    storyImages: 'imagePair',
    storyStatement: 'statement',
    storyFootprint: 'footprint',
    storyDivisions: 'divisions',
    storySectors: 'sectors',
    storyClients: 'clients',
    storyContact: 'contact',
  } as const
  return (
    <StoryPanel
      layout={layout[panel.blockType]}
      theme={panel.theme ?? 'cotton'}
      {...widthStyle(panel.width)}
    >
      {children}
    </StoryPanel>
  )
}

function renderPanel(
  panel: Panel,
  text: BlockText,
  locale: Locale,
  isFirst: boolean,
  shared: Shared,
): ReactNode {
  switch (panel.blockType) {
    case 'storyIntro': {
      const p = panel as PanelOf<'storyIntro'>
      return (
        <>
          <Field pattern={Number(p.pattern ?? 0) as PatternId} framing="intro" />
          <div className="s">
            <div>
              {p.statement ? <p className="s36">{text(p.statement)}</p> : null}
              {p.ctas?.length ? (
                <span className="btns">
                  {p.ctas.map((item, i) => (
                    <Cta key={item.id ?? i} cta={item.cta} locale={locale} />
                  ))}
                </span>
              ) : null}
            </div>
          </div>
          <BlockTitle isFirst={isFirst} className="t151">
            <TitleLines lines={lines(text(p.title))} />
          </BlockTitle>
          <span className="scroll cap" aria-hidden="true">
            {shared.scroll}
            <i />
          </span>
        </>
      )
    }
    case 'storyImages': {
      const p = panel as PanelOf<'storyImages'>
      const mosaic = doc(p.mosaic)
      return (
        <>
          {mosaic?.url ? (
            <TileMosaic
              src={mosaic.url}
              edge="l"
              cols={p.columns ?? 18}
              focal={focalOf(p.mosaic)}
              label={mosaic.alt}
              className="full"
            />
          ) : (
            // No photo yet: the empty frame, as the reference shows it until its photo loads.
            <figure className="tm full" aria-hidden="true" />
          )}
          <Media
            className="inset"
            image={mediaImage(p.inset)}
            mobileImage={mediaImage(p.insetMobile)}
            sizes="340px"
            reveal
          />
        </>
      )
    }
    case 'storyStatement': {
      const p = panel as PanelOf<'storyStatement'>
      return (
        <>
          {p.label ? <Label>{text(p.label)}</Label> : null}
          <BrTitle text={text(p.title)} className="t151" />
          <div className="b">
            {p.body ? <p className="b24">{text(p.body)}</p> : null}
            <Cta cta={p.cta} locale={locale} variant="arrow" />
          </div>
        </>
      )
    }
    case 'storyFootprint': {
      const p = panel as PanelOf<'storyFootprint'>
      return (
        <>
          {p.label ? <Label>{text(p.label)}</Label> : null}
          <BrTitle text={text(p.title)} className="t78" />
          {p.body ? <p className="bd b14 m">{text(p.body)}</p> : null}
          <div className="figs4">
            {(p.figures ?? []).map((figure, i) => {
              const stat = statOf(figure.stat)
              if (!stat) return null
              const counts = stat.countable ?? countable(stat.value)
              return (
                <div
                  key={figure.id ?? i}
                  className="gs rv"
                  style={cssVars({ '--rd': revealDelay(i) })}
                >
                  <p className="f64" data-cu={counts ? '' : undefined}>
                    {stat.value}
                  </p>
                  <p className="b14 m">{text(figure.label) || stat.label}</p>
                </div>
              )
            })}
          </div>
        </>
      )
    }
    case 'storyDivisions': {
      const p = panel as PanelOf<'storyDivisions'>
      return (
        <>
          {p.label ? <Label>{text(p.label)}</Label> : null}
          <BrTitle text={text(p.title)} className="t56" />
          {p.body ? <p className="bd b14 m">{text(p.body)}</p> : null}
          <div className="cards">
            {shared.divisions.map((division, i) => (
              <SmartLink
                key={division.id}
                href={
                  hrefFor(
                    { type: 'document', document: { relationTo: 'divisions', value: division } },
                    locale,
                  ) ?? '#'
                }
                className="card rv"
                style={cssVars({ '--rd': revealDelay(i) })}
              >
                <Media
                  image={mediaImage(division.cardImage)}
                  mobileImage={mediaImage(division.cardImageMobile)}
                  caption={division.name}
                  sizes="400px"
                  reveal
                  pattern={Number(division.pattern ?? 0) as PatternId}
                />
                <span className="mk">
                  <DivisionMark kind={division.mark} label={division.markLabel} size="card" />
                </span>
                <p className="b14 m">{division.cardLine}</p>
                <ArrowLink>{division.cardLinkLabel}</ArrowLink>
              </SmartLink>
            ))}
          </div>
        </>
      )
    }
    case 'storySectors': {
      const p = panel as PanelOf<'storySectors'>
      const items =
        p.source === 'manual' ? (p.items ?? []).map((i) => text(i.text)) : shared.sectors
      return (
        <>
          {p.label ? <Label>{text(p.label)}</Label> : null}
          <BrTitle text={text(p.title)} className="t78" />
          <NumberedList items={items} columns={2} rows={Math.ceil(items.length / 2)} />
          <Cta cta={p.cta} locale={locale} variant="arrow" />
        </>
      )
    }
    case 'storyClients': {
      const p = panel as PanelOf<'storyClients'>
      const names =
        p.source === 'manual' ? (p.items ?? []).map((i) => text(i.text)) : shared.clients
      return (
        <>
          {p.label ? <Label>{text(p.label)}</Label> : null}
          <BrTitle text={text(p.title)} className="t78" />
          <ul>
            {names.map((name, i) => (
              <li key={i}>{name}</li>
            ))}
          </ul>
        </>
      )
    }
    case 'storyContact': {
      const p = panel as PanelOf<'storyContact'>
      const footer = shared.footer
      return (
        <>
          {p.label ? <Label>{text(p.label)}</Label> : null}
          <BrTitle text={text(p.title)} className="t78" />
          {p.body ? <p className="bd b14 m">{text(p.body)}</p> : null}
          <Cta cta={p.cta} locale={locale} variant="light" />
          <div className="qfw">
            {shared.contactForm ? (
              <EnquiryForm
                form={shared.contactForm.form}
                context={shared.contactForm.context}
                variant="quick"
                locale={locale}
                buttonLabel={text(p.buttonLabel)}
                buttonVariant="light"
              />
            ) : null}
          </div>
          {footer ? (
            <>
              <nav className="so b14" aria-label={footer.socialLabel}>
                {footer.social.links.map((link) => (
                  <SmartLink key={link.href} className="u" href={link.href} newTab>
                    {link.label}
                  </SmartLink>
                ))}
              </nav>
              <div className="wmw">
                <Wordmark />
              </div>
              <p className="cp b12">{footer.copyright}</p>
              <p className="lgp b12">
                {footer.legal.map((link) => (
                  <SmartLink key={link.href} href={link.href}>
                    {link.label}
                  </SmartLink>
                ))}
              </p>
            </>
          ) : null}
        </>
      )
    }
  }
}

async function loadShared(panels: Panel[], locale: Locale): Promise<Shared> {
  const has = (type: Panel['blockType'], source?: string) =>
    panels.some(
      (p) => p.blockType === type && (!source || (p as { source?: string }).source !== 'manual'),
    )
  const contact = panels.find((p) => p.blockType === 'storyContact') as
    PanelOf<'storyContact'> | undefined
  const form = contact ? doc<Form>(contact.form) : null
  const [strings, divisions, sectors, clients, footer, context] = await Promise.all([
    has('storyIntro') || has('storyContact') ? getGlobal('ui-strings', locale) : null,
    has('storyDivisions') ? getCollection('divisions', locale) : [],
    has('storySectors', 'sectors') ? getCollection('sectors', locale) : [],
    has('storyClients', 'clients')
      ? getCollection('clients', locale, { where: { showOnHome: { equals: true } } })
      : [],
    has('storyContact')
      ? Promise.all([getGlobal('footer', locale), getGlobal('site-settings', locale)])
      : null,
    form ? formContext(form, locale) : null,
  ])
  return {
    scroll: strings?.scroll?.nudge ?? '',
    divisions,
    sectors: sectors.map((s) => s.name),
    clients: clients.map((c) => c.name),
    footer: footer && strings ? footerContent(footer[0], strings, footer[1], locale) : null,
    contactForm: form && context ? { form, context } : null,
  }
}

/** The reference's home direction C: the pinned track of panels (src/scroll/HorizontalStory). */
export async function HorizontalStoryBlock({
  label,
  panels,
  section,
  locale,
  isFirst,
}: StoryData & BlockContext) {
  if (!panels?.length) return null
  const [text, shared] = await Promise.all([blockText(locale), loadShared(panels, locale)])
  const hide =
    section?.hideOn === 'mobile' ? 'hide-m' : section?.hideOn === 'desktop' ? 'show-m' : undefined

  return (
    <HorizontalStory
      label={text(label) || undefined}
      className={cx(hide)}
      editId={editIdOf(section)}
    >
      {panels.map((panel, i) => (
        <PanelFrame key={panel.id ?? i} panel={panel}>
          {renderPanel(panel, text, locale, isFirst && i === 0, shared)}
        </PanelFrame>
      ))}
    </HorizontalStory>
  )
}
