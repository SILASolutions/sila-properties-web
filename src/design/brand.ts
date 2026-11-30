/**
 * The brand files in public/brand and the frame each one is drawn in. Each file holds the shape as
 * `<symbol id="mark">`, which components draw with `<use>`, so the company name lives only in
 * these files. They're the sila-properties-brand skill's supplied lock-ups (assets/logos/svg),
 * with their paths unchanged and filled with currentColor, never redrawn or retyped. Replacing a
 * lock-up means replacing its file and, if its proportions change, its width and height here.
 */
export type BrandFile = {
  /** Public path of the SVG, with the symbol fragment. */
  href: string
  /** The outer frame, in the file's own units. */
  width: number
  height: number
}

const file = (name: string, width: number, height: number): BrandFile => ({
  href: `/brand/${name}.svg#mark`,
  width,
  height,
})

export const WORDMARKS = {
  /** Lock-up B, SILA PROPERTIES on one line (the skill's lockup-horizontal). */
  line: file('wordmark-line', 3001.7, 202.48),
  /** Lock-up A, the main lock-up, SILA over PROPERTIES: the logo search engines and job sites show. */
  stacked: file('wordmark-stacked', 1171.71, 520.87),
} as const satisfies Record<string, BrandFile>

export type WordmarkVariant = keyof typeof WORDMARKS

/** Width ÷ height. */
export const ratioOf = ({ width, height }: BrandFile): number => width / height
