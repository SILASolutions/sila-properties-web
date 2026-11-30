import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { SmartLink } from '@/design/primitives/SmartLink'
import { getGlobal } from '@/lib/cms'
import { cssVars } from '@/lib/css-vars'
import { localizePath } from '@/lib/links'
import type { PageHeroBlock as PageHeroData } from '@/payload-types'

import { Body } from '../BlockHeader'
import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines, mediaImage } from '../content'
import { Cta } from '../Cta'
import { TitleLines } from '../HeroField/Component'
import { type BlockContext, sectionProps } from '../section-props'

/** An inner page's opening (heroes.css `.pgh`). */
export async function PageHeroBlock({
  crumb,
  label,
  title,
  sub,
  line,
  lede,
  body,
  copyAt,
  ctas,
  image,
  imageHeight,
  section,
  locale,
  isFirst,
}: PageHeroData & BlockContext) {
  const [text, strings] = await Promise.all([blockText(locale), getGlobal('ui-strings', locale)])
  const photo = mediaImage(image)
  const copy = text(body)
  const leadCopy = text(lede)

  return (
    <Section {...sectionProps(section)} grid className="pgh">
      {crumb ? (
        <nav className="lbl bc" aria-label={strings.general.breadcrumb}>
          <SmartLink href={localizePath('/', locale)}>{strings.project.home}</SmartLink>
          <span aria-current="page">{text(crumb)}</span>
        </nav>
      ) : null}
      {label ? <Label className="pgh-l">{text(label)}</Label> : null}
      <BlockTitle isFirst={isFirst} className="t128">
        <TitleLines lines={lines(text(title))} />
      </BlockTitle>
      {sub ? <p className="sub hs">{text(sub)}</p> : null}
      {line ? <span className="gl hs" aria-hidden="true" /> : null}
      {leadCopy || copy || ctas?.length ? (
        <div className="r" style={cssVars({ '--cx': (copyAt ?? 1180) - 120 })}>
          {leadCopy ? <p className="b24">{leadCopy}</p> : null}
          {copy ? <Body text={copy} /> : null}
          {ctas?.length ? (
            <div className="btns">
              {ctas.map((item, i) => (
                <Cta key={item.id ?? i} cta={item.cta} locale={locale} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {photo ? (
        <Media
          image={photo}
          className="pw"
          priority
          sizes="(max-width: 760px) 100vw, 88vw"
          style={cssVars({ '--ph-h': imageHeight ?? 636 })}
        />
      ) : null}
    </Section>
  )
}
