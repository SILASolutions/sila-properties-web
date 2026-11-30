import { OG_COLOURS } from '@/design/og-card'

/**
 * The share image (BLUEPRINT §10), engine side: its size, and a brand mark ready for it. Its look,
 * colours and fonts are the skin's (src/design/og-card.tsx, ADR-0008 in SILA Properties), so
 * each site draws its own card through the same route (/api/og).
 */
export { OG_COLOURS, OG_FONTS, OG_MARK_FILE, OgCard } from '@/design/og-card'

export const OG_SIZE = { width: 1200, height: 630 }

/** A mark ready for the image: an SVG data address and its width ÷ height. */
export type OgMark = { src: string; ratio: number }

/**
 * A brand mark for the share image, from its file in public/brand: the file's symbol as an SVG
 * of its own, drawn in the card's text colour with any accent part in its accent. Satori follows
 * no `<use>` and reads no CSS variables, so the colours are written in; the shapes stay the
 * file's own (design rule 7).
 */
export function ogMark(file: string): OgMark | null {
  const symbol = /<symbol\b[^>]*\bviewBox="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/.exec(file)
  if (!symbol) return null
  const [, viewBox = '', shapes = ''] = symbol
  const [, , width = 0, height = 0] = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  if (!width || !height) return null
  const drawn = shapes
    .replaceAll('currentColor', OG_COLOURS.text)
    .replace(/var\(--clay[^)]*\)/g, OG_COLOURS.accent)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">${drawn}</svg>`
  return {
    src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    ratio: width / height,
  }
}
