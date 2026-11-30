/**
 * The share image's look (M8, ADR-0008): SILA Properties' card, which the engine's /api/og draws
 * (src/lib/seo/og.tsx). On Deep Burgundy:
 * - the stacked wordmark at the top left, in white (large, in the title's place, on the home
 *   page's card);
 * - the label in Geist capitals, in Champagne;
 * - the title in the display face's capitals, in white;
 * - the gradient line under the title;
 * - a rule, with the copper square at its right.
 * Satori draws plain colours, so these are the tokens' own values (src/design/tokens.css; a test
 * keeps them in step). Another site's design changes this file, not the engine.
 */
export const OG_COLOURS = {
  /** The card's ground. */
  ground: '#2e0200',
  /** The title and the wordmark. */
  text: '#ffffff',
  /** The label and the site's name. */
  muted: '#c8b7a5',
  /** A brand mark's accent part, if it has one. */
  accent: '#d97843',
  rule: 'rgba(247, 246, 242, 0.18)',
  /** The signature gradient, for the gradient line and the copper square only. */
  gradient: ['#270200', '#701f1e', '#d97843'],
} as const

/** The fonts the card sets, from src/design/fonts (Satori reads TTF, not WOFF2). */
export const OG_FONTS = [
  { name: 'Geist', file: 'Geist-Light.ttf', weight: 300 },
  // The display face: Marcellus until SILA holds Partner Serif's web licence (ADR-0001).
  { name: 'Display', file: 'Marcellus-Regular.ttf', weight: 400 },
] as const

/** The brand file the card shows at its top left (public/brand). */
export const OG_MARK_FILE = 'wordmark-stacked.svg'

const [g1, g2, g3] = OG_COLOURS.gradient

export function OgCard({
  title,
  label,
  site,
  mark,
}: {
  title: string
  label?: string
  site: string
  mark?: { src: string; ratio: number } | null
}) {
  const markHeight = 72
  // When the title is the site's own name (the home page), the wordmark itself takes the title's
  // place, large: the name is never retyped as a logo (brand rule 6).
  const named = title.trim().toLowerCase() === site.trim().toLowerCase()
  const shown = named ? null : mark
  const logo = named ? mark : null
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: OG_COLOURS.ground,
        color: OG_COLOURS.text,
        padding: 64,
        fontFamily: 'Geist',
      }}
    >
      <div style={{ display: 'flex', height: markHeight }}>
        {shown ? (
          // Satori draws the image; next/image has no part in it.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shown.src}
            alt=""
            width={Math.round(markHeight * shown.ratio)}
            height={markHeight}
          />
        ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {label ? (
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              letterSpacing: 2.8,
              textTransform: 'uppercase',
              color: OG_COLOURS.muted,
              marginBottom: 28,
            }}
          >
            {label}
          </div>
        ) : null}
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.src} alt="" width={Math.round(150 * logo.ratio)} height={150} />
        ) : (
          <div
            style={{
              display: 'flex',
              maxWidth: 960,
              fontFamily: 'Display',
              fontSize: title.length > 40 ? 64 : 84,
              lineHeight: 0.95,
              textTransform: 'uppercase',
            }}
          >
            {title}
          </div>
        )}
        {/* The logo keeps its clear space (1.5 L): no line under it, the rule well below. */}
        {logo ? null : (
          <div
            style={{
              display: 'flex',
              width: 200,
              height: 4,
              marginTop: 36,
              backgroundImage: `linear-gradient(90deg, ${g1}, ${g2}, ${g3})`,
            }}
          />
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: `1px solid ${OG_COLOURS.rule}`,
            marginTop: logo ? 140 : 48,
            paddingTop: 20,
            fontSize: 18,
            letterSpacing: 2.5,
            textTransform: 'uppercase',
            color: OG_COLOURS.muted,
          }}
        >
          {/* The wordmark names the site when it's there; the name alone otherwise. */}
          <span>{mark ? null : site}</span>
          <span
            style={{
              width: 20,
              height: 20,
              backgroundImage: `linear-gradient(135deg, ${g3}, ${g2}, ${g1})`,
            }}
          />
        </div>
      </div>
    </div>
  )
}
