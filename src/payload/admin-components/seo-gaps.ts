/** What a document’s search and sharing fields lack (M12): the admin’s SEO check reads it. */
export type Meta = { title?: string | null; description?: string | null; image?: unknown }

export function seoGaps(meta: Meta): string[] {
  const gaps: string[] = []
  if (!meta.description)
    gaps.push('No meta description: search engines will quote some text from the page instead.')
  else if (meta.description.length < 50)
    gaps.push('The meta description is short: aim for 50 to 160 characters.')
  if (!meta.image) gaps.push('No share image: the generated brand image is used.')
  return gaps
}
