/**
 * The share image's look (M10, BLUEPRINT §10): the ink ground, a field of halftone squares with
 * one orange square, the division's mark, the label in small capitals and the title in Geist Light
 * capitals, the site's name in the corner. Satori draws plain colours, so these are the tokens' own values
 * (src/design/tokens.css; a test keeps them in step).
 */
export const OG_COLOURS = {
  ink: '#071a26',
  cotton: '#f7f6f2',
  orange: '#ff4b1f',
  muted: '#9ea3a0',
  rule: 'rgba(255, 255, 255, 0.12)',
} as const

export const OG_SIZE = { width: 1200, height: 630 }

/** A mark ready for the image: an SVG data address and its width ÷ height. */
export type OgMark = { src: string; ratio: number }

/**
 * A division mark for the share image, from its file in public/brand: the file's symbol as an SVG
 * of its own, drawn cotton with its orange part orange. Satori follows no `<use>` and reads no CSS
 * variables, so the colours are written in; the shapes stay the file's own (design rule 7).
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
    .replaceAll('currentColor', OG_COLOURS.cotton)
    .replace(/var\(--orange[^)]*\)/g, OG_COLOURS.orange)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">${drawn}</svg>`
  return {
    src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    ratio: width / height,
  }
}

/** The halftone field: squares that grow toward a centre, as the site's fields do. */
function Halftone() {
  const cells: { x: number; y: number; size: number; accent: boolean }[] = []
  const columns = 14
  const rows = 12
  const pitch = 26
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const dx = column - 9.5
      const dy = row - 4.5
      const weight = Math.max(0, 1 - Math.hypot(dx, dy) / 8)
      const size = Math.round(2 + weight * 14)
      if (size > 3)
        cells.push({ x: column * pitch, y: row * pitch, size, accent: column === 10 && row === 4 })
    }
  }
  return (
    <div
      style={{
        position: 'absolute',
        right: 64,
        top: 64,
        width: columns * pitch,
        height: rows * pitch,
        display: 'flex',
      }}
    >
      {cells.map((cell, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: cell.x + (pitch - cell.size) / 2,
            top: cell.y + (pitch - cell.size) / 2,
            width: cell.size,
            height: cell.size,
            background: cell.accent ? OG_COLOURS.orange : OG_COLOURS.cotton,
            opacity: cell.accent ? 1 : 0.18 + (cell.size / 16) * 0.5,
          }}
        />
      ))}
    </div>
  )
}

/** The image: the division's mark when there is one, the label, the title and the site's name. */
export function OgCard({
  title,
  label,
  site,
  mark,
}: {
  title: string
  label?: string
  site: string
  mark?: OgMark | null
}) {
  // The stacked FFS mark is drawn taller, as on the site (MARK_SIZES).
  const markHeight = mark && mark.ratio < 3 ? 68 : 40
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: OG_COLOURS.ink,
        color: OG_COLOURS.cotton,
        padding: 64,
        fontFamily: 'Geist',
        position: 'relative',
      }}
    >
      <Halftone />
      <div style={{ display: 'flex', height: 68 }}>
        {mark ? (
          // Satori draws the image; next/image has no part in it.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mark.src}
            alt=""
            width={Math.round(markHeight * mark.ratio)}
            height={markHeight}
          />
        ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {label ? (
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: OG_COLOURS.muted,
            }}
          >
            {label}
          </div>
        ) : null}
        <div
          style={{
            display: 'flex',
            maxWidth: 900,
            fontSize: title.length > 48 ? 56 : 72,
            lineHeight: 0.98,
            letterSpacing: -2.5,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: `1px solid ${OG_COLOURS.rule}`,
            paddingTop: 20,
            fontSize: 20,
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          <span>{site}</span>
          <span style={{ width: 12, height: 12, background: OG_COLOURS.orange }} />
        </div>
      </div>
    </div>
  )
}
