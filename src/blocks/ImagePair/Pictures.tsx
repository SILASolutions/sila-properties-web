import { Media } from '@/design/primitives/Media'
import { cssVars } from '@/lib/css-vars'
import type { PatternId } from '@/motion/halftone/field'

import { mediaImage } from '../content'

type Item = {
  id?: string | null
  image?: Parameters<typeof mediaImage>[0]
  columns?: number | null
  pattern?: string | null
  height?: number | null
}

type Props = {
  kind?: 'none' | 'pair' | 'strip' | 'wide' | null
  images?: Item[] | null
}

/** An image pair on the 12 columns, or a strip of squares (see ./fields.ts). */
export function Pictures({ kind, images }: Props) {
  if (!kind || kind === 'none' || !images?.length) return null

  if (kind === 'wide') {
    const [item] = images
    return (
      <Media
        image={mediaImage(item?.image)}
        className="pw"
        sizes="(max-width: 760px) 100vw, 88vw"
        style={cssVars({ '--ph-h': item?.height ?? 620 })}
      />
    )
  }

  if (kind === 'strip') {
    return (
      <div className="strip">
        {images.slice(0, 8).map((item, i) => (
          <Media
            key={item.id ?? i}
            image={mediaImage(item.image)}
            sizes="(max-width: 760px) 25vw, 12vw"
          />
        ))}
      </div>
    )
  }

  const pair = images.slice(0, 2)
  const spans = pair.map((item, i) => item.columns ?? (i === 0 ? 4 : 8))
  const starts = spans.map((_, i) => 1 + spans.slice(0, i).reduce((sum, n) => sum + n, 0))
  return (
    <div className="pics">
      {pair.map((item, i) => {
        const span = spans[i]!
        const start = starts[i]!
        const gridColumn = `${start}/${Math.min(start + span, 13)}`
        return (
          <Media
            key={item.id ?? i}
            image={mediaImage(item.image)}
            sizes={`(max-width: 760px) 100vw, ${Math.round((span / 12) * 100)}vw`}
            reveal
            pattern={Number(item.pattern ?? 0) as PatternId}
            style={{ gridColumn }}
          />
        )
      })}
    </div>
  )
}
