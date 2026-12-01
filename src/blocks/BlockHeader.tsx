import { type CSSProperties, Fragment, type ReactNode } from 'react'

import { HEADING } from '@/design/blocks'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { revealDelay } from '@/design/primitives/RowList'
import type { Locale } from '@/i18n/config'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import type { BlockHeader as HeaderData } from '@/payload-types'

import { BlockTitle } from './BlockTitle'
import type { BlockText } from './block-text'
import { lines, paragraphs } from './content'
import { Cta } from './Cta'

type Props = {
  header: HeaderData | null | undefined
  text: BlockText
  locale: Locale
  isFirst: boolean
  /** Stacked layout: content beside the title, such as a diagram (the reference's `.sx`). */
  aside?: ReactNode
}

/** Reveal props for the n-th revealed sibling (the reference's tagReveal). */
export const reveal = (index: number) => ({
  className: 'rv',
  style: cssVars({ '--rd': revealDelay(index) }),
})

/** The class the section needs for a header layout (the split grid). */
export const headerClass = (header: HeaderData | null | undefined) =>
  // A caption sits in the reference's `.split` grid too: its row gap parts it from what follows.
  header?.layout === 'split' || header?.layout === 'caption' || !header?.layout
    ? 'split'
    : undefined

function Title({
  header,
  text,
  isFirst,
  className,
  style,
}: Pick<Props, 'header' | 'text' | 'isFirst'> & {
  className?: string
  style?: CSSProperties
}) {
  const parts = lines(text(header?.title))
  if (!parts.length) return null
  return (
    <BlockTitle
      isFirst={isFirst}
      className={cx(header?.compactTitle ? HEADING.compactTitle : HEADING.title, className)}
      style={style}
    >
      {parts.map((line, i) => (
        <Fragment key={i}>
          {i ? <br /> : null}
          <HeadlineText text={line} />
        </Fragment>
      ))}
    </BlockTitle>
  )
}

/** Body copy: one paragraph as itself, several as the reference's `.paras`. */
export function Body({
  text,
  className,
  style,
}: {
  text: string
  className?: string
  style?: CSSProperties
}) {
  const ps = paragraphs(text)
  if (!ps.length) return null
  if (ps.length === 1) {
    return (
      <p className={cx(HEADING.body, className)} style={style}>
        {ps[0]}
      </p>
    )
  }
  return (
    <div className={cx(HEADING.body, 'paras', className)} style={style}>
      {ps.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}

/**
 * A block's heading, laid out as the reference does: `split` (label, title left, copy right),
 * `stacked` (the `.shd` header, with an optional diagram beside the title), `wide` (home
 * direction A: label, title and lede stacked) or a caption line. Renders into the section grid.
 */
export function BlockHeader({ header, text, locale, isFirst, aside }: Props) {
  const layout = header?.layout ?? 'split'
  if (!header || layout === 'none') return null
  const label = text(header.label)
  // The sub-label under the title (the design's sub15), in every layout that has a title.
  const sub = text(header.sub)
  const subLine = sub ? <p className={cx(HEADING.sub, 'hs')}>{sub}</p> : null

  if (layout === 'caption') return label ? <p className="cap m full">{label}</p> : null

  if (layout === 'stacked') {
    return (
      <div className="shd">
        {label ? <Label>{label}</Label> : null}
        <Title
          header={header}
          text={text}
          isFirst={isFirst}
          className={cx(header.wideTitle && 'wide', 'rv')}
          style={cssVars({ '--rd': revealDelay(0) })}
        />
        {subLine}
        {aside ? (
          <div {...reveal(1)} className="sx rv">
            {aside}
          </div>
        ) : null}
      </div>
    )
  }

  if (layout === 'wide') {
    const lede = text(header.lede)
    return (
      <>
        {label ? <Label className="full">{label}</Label> : null}
        <Title
          header={header}
          text={text}
          isFirst={isFirst}
          className="full rv"
          style={{
            marginTop: 'calc(21 * var(--k))',
            maxWidth: `calc(${header.titleWidth ?? 900} * var(--k))`,
            ...cssVars({ '--rd': revealDelay(0) }),
          }}
        />
        {sub ? <p className={cx(HEADING.sub, 'hs full')}>{sub}</p> : null}
        {lede ? (
          <p
            className={cx(HEADING.lede, 'full')}
            style={{ marginTop: 'calc(24 * var(--k))', maxWidth: 'calc(553 * var(--k))' }}
          >
            {lede}
          </p>
        ) : null}
      </>
    )
  }

  // Split: everything in `.r` fades up in turn.
  const lede = text(header.lede)
  const body = text(header.body)
  let index = 0
  const next = () => cssVars({ '--rd': revealDelay(index++) })
  const copy = [
    lede ? (
      <p key="lede" className={cx(HEADING.lede, 'rv')} style={next()}>
        {lede}
      </p>
    ) : null,
    body ? <Body key="body" text={body} className="rv" style={next()} /> : null,
    header.cta?.label ? (
      <Cta key="cta" cta={header.cta} locale={locale} className="rv" style={next()} />
    ) : null,
  ].filter(Boolean)

  return (
    <>
      {label ? <Label>{label}</Label> : null}
      <Title
        header={header}
        text={text}
        isFirst={isFirst}
        className="rv"
        style={cssVars({ '--rd': revealDelay(0) })}
      />
      {subLine}
      {copy.length ? <div className="r">{copy}</div> : null}
    </>
  )
}
