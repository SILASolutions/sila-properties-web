import Image from 'next/image'

import { Cta } from '@/blocks/Cta'
import { mediaImage, statOf } from '@/blocks/content'
import { FigureItem } from '@/design/primitives/FigureItem'
import { Media } from '@/design/primitives/Media'
import { Prose } from '@/design/primitives/Prose'
import type { Locale } from '@/i18n/config'
import { cx } from '@/lib/cx'
import { resolveStatTokens } from '@/lib/stat-tokens'
import type { Insight } from '@/payload-types'

type Block = NonNullable<Insight['body']>[number]

/** A captioned image: the image, then its caption and credit. */
function Figure({ image, caption }: { image: ReturnType<typeof mediaImage>; caption: string }) {
  return (
    <figure className="ibf">
      <div className={cx('ph', image && 'has-img')}>
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="(min-width: 761px) 58vw, 100vw"
            style={{ objectPosition: `${image.focalX ?? 50}% ${image.focalY ?? 50}%` }}
          />
        ) : null}
      </div>
      {caption ? <figcaption className="b12 m">{caption}</figcaption> : null}
    </figure>
  )
}

/**
 * An insight's body (M10, BLUEPRINT §8.3), block by block in the article's column: text, images
 * (a wide one leaves the column), captioned figures, quotes, figures from Stats, calls to action
 * and galleries. In the site's language: b20 text, display quotes, the figures' own type.
 */
export function InsightBody({
  blocks,
  stats,
  locale,
}: {
  blocks: Block[]
  stats: Readonly<Record<string, string>>
  locale: Locale
}) {
  const words = (value: string | null | undefined) => resolveStatTokens(value ?? '', stats)
  return (
    <>
      {blocks.map((block, i) => {
        const key = block.id ?? i
        switch (block.blockType) {
          case 'insightText':
            return (
              <Prose
                key={key}
                className="b20 prose ib"
                data={block.text}
                stats={stats}
                locale={locale}
              />
            )
          case 'insightImage':
            return (
              <Media
                key={key}
                image={mediaImage(block.image)}
                className={cx('ibi', block.wide && 'wide')}
                sizes={block.wide ? '100vw' : '(min-width: 761px) 58vw, 100vw'}
              />
            )
          case 'insightFigure': {
            const caption = [words(block.caption), words(block.credit)].filter(Boolean).join(' · ')
            return <Figure key={key} image={mediaImage(block.image)} caption={caption} />
          }
          case 'insightQuote': {
            const who = [words(block.name), words(block.role)].filter(Boolean).join(', ')
            return (
              <blockquote key={key} className="ibq">
                <p className="t32">{words(block.quote)}</p>
                {who ? <footer className="cap">{who}</footer> : null}
              </blockquote>
            )
          }
          case 'insightStat': {
            const stat = statOf(block.stat)
            if (!stat) return null
            return (
              <div key={key} className="ibs">
                <FigureItem value={stats[stat.key] ?? stat.value} label={stat.label} size="f96" />
                {block.context ? <p className="b14 m">{words(block.context)}</p> : null}
              </div>
            )
          }
          case 'insightCta':
            return (
              <p key={key} className="ibc">
                <Cta cta={block.cta} locale={locale} />
              </p>
            )
          case 'insightGallery':
            return (
              <div key={key} className="ibg">
                {(block.images ?? []).map((item, j) => (
                  <Figure
                    key={item.id ?? j}
                    image={mediaImage(item.image)}
                    caption={words(item.caption)}
                  />
                ))}
              </div>
            )
          default:
            return null
        }
      })}
    </>
  )
}
