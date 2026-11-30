/**
 * The brand files in public/brand and the frame each one is drawn in. Each file holds the shape as
 * `<symbol id="mark">`, which components draw with `<use>`, so the company name lives only in
 * these files (ADR-0002). Replacing a lock-up means replacing its file and, if its proportions
 * change, its width and height here.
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
  /** SILA Solutions lock-up B, on one line: the nav, mobile menu, footer and preloader (ADR-0025). */
  line: file('wordmark-line', 2831.35, 214.91),
  /** Lock-up A, the main lock-up, stacked: the logo search engines and job sites show. */
  stacked: file('wordmark-stacked', 1184.28, 548.54),
} as const satisfies Record<string, BrandFile>

export type WordmarkVariant = keyof typeof WORDMARKS

/**
 * The sub-brand wordmarks (ADR-0025). Orange parts read the --orange token. `ifm` keeps its key,
 * stored on each division, and draws SILA FM, the brand's name for Facility Management.
 */
export const DIVISION_MARKS = {
  ifm: file('mark-ifm', 1504.01, 318.51),
  adv: file('mark-adv', 2357.18, 317.37),
  mhe: file('mark-mhe', 1685.01, 317.45),
  tech: file('mark-tech', 1756.24, 317.55),
  ffs: file('mark-ffs', 1517.39, 784.21),
} as const satisfies Record<string, BrandFile>

export type DivisionMarkKind = keyof typeof DIVISION_MARKS

/** Width ÷ height, as the reference's `SB[k].r`. */
export const ratioOf = ({ width, height }: BrandFile): number => width / height
