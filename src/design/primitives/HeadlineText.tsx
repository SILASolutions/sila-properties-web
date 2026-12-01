/**
 * A headline's text with the brand's emphasis: words between asterisks (`TURNING VISION INTO
 * *PLACE*`) are set in the display face's Regular weight instead of its Light. Emphasis is a weight
 * change, never bold, italic or colour (sila-properties-brand). The asterisks aren't shown. Marcellus,
 * which stands in for Partner Serif until its web licence (ADR-0001), has one weight, so emphasis
 * shows once the licensed face is in.
 */
export function HeadlineText({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*)/)
  if (parts.length === 1) return text
  return (
    <>
      {parts.map((part, i) =>
        part.length > 2 && part.startsWith('*') && part.endsWith('*') ? (
          <em key={i}>{part.slice(1, -1)}</em>
        ) : (
          part
        ),
      )}
    </>
  )
}
