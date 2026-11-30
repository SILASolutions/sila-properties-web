import type { MediaImage } from '@/design/primitives/Media'
import type { Division, Media, Stat } from '@/payload-types'

/** Paragraphs from a textarea: a blank line separates them. */
export const paragraphs = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

/** Lines from a textarea: each line break starts a new line. */
export const lines = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

/** A related document when it's populated, otherwise null (an id means depth ran out). */
export const doc = <T extends object>(value: number | T | null | undefined): T | null =>
  value && typeof value === 'object' ? value : null

/** A Media upload as the Media primitive's image. */
export function mediaImage(media: number | Media | null | undefined): MediaImage | null {
  const m = doc(media)
  if (!m?.url) return null
  return { url: m.url, alt: m.alt, focalX: m.focalX, focalY: m.focalY }
}

/** A media upload's focal point as fractions, for the tile mosaic. */
export const focalOf = (media: number | Media | null | undefined): [number, number] => {
  const m = doc(media)
  return [(m?.focalX ?? 50) / 100, (m?.focalY ?? 50) / 100]
}

export const statOf = (stat: number | Stat | null | undefined) => doc<Stat>(stat)
export const divisionOf = (division: number | Division | null | undefined) =>
  doc<Division>(division)
