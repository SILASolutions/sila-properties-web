import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import type { HomeHeroBlock as HomeHeroData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines, mediaImage } from '../content'
import { Cta } from '../Cta'
import { TitleLines } from '../HeroField/Component'
import { type BlockContext, sectionProps } from '../section-props'

/** The home page's opening: the photograph, the title in lines and the buttons (heroes.css `.hh`). */
export async function HomeHeroBlock({
  label,
  title,
  sub,
  lede,
  ctas,
  image,
  mobileImage,
  caption,
  captionNote,
  section,
  locale,
  isFirst,
}: HomeHeroData & BlockContext) {
  const text = await blockText(locale)
  const photo = mediaImage(image)
  const phone = mediaImage(mobileImage)

  return (
    // Always on its photo fading to Burgundy, so always the dark ground's colours, whatever theme
    // the section is given (as the project hero).
    <Section {...sectionProps(section)} theme="burgundy" grid className="hh">
      {photo ? (
        <Media image={photo} mobileImage={phone} className="hh-ph" priority sizes="100vw" />
      ) : null}
      <div className="hh-c">
        {label ? <Label>{text(label)}</Label> : null}
        <BlockTitle isFirst={isFirst} className="t128">
          <TitleLines lines={lines(text(title))} />
        </BlockTitle>
        <span className="gl" aria-hidden="true" />
        {sub ? <p className="sub">{text(sub)}</p> : null}
        {lede ? <p className="b24 hh-l">{text(lede)}</p> : null}
        {ctas?.length ? (
          <div className="btns">
            {ctas.map((item, i) => (
              <Cta key={item.id ?? i} cta={item.cta} locale={locale} />
            ))}
          </div>
        ) : null}
      </div>
      {caption || captionNote ? (
        <p className="hh-cap b15">
          {caption ? <span>{text(caption)}</span> : null}
          {captionNote ? <span className="m">{text(captionNote)}</span> : null}
        </p>
      ) : null}
    </Section>
  )
}
