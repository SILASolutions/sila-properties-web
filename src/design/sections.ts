/**
 * This site's section grounds and spacing steps, from the design (docs/DESIGN_INVENTORY.md,
 * ADR-0002). The Section primitive, the section settings field and the visual editor read them
 * from here, so another site's design changes this file, not the engine.
 */

/** A section's ground: its stored value, its names and its class. `dark` sets light text. */
export const THEMES = [
  {
    value: 'limestone',
    label: 'Limestone',
    adminLabel: 'Limestone (light)',
    className: 'limestone',
    dark: false,
  },
  {
    value: 'ivory',
    label: 'Ivory',
    adminLabel: 'Ivory Stone, with the maze pattern (light)',
    className: 'ivory',
    dark: false,
  },
  {
    value: 'burgundy',
    label: 'Burgundy',
    adminLabel: 'Deep Burgundy, with the checker pattern (dark)',
    className: 'dark',
    dark: true,
  },
] as const

export type SectionTheme = (typeof THEMES)[number]['value']

export const DEFAULT_THEME: SectionTheme = 'limestone'

export const THEME_CLASS = Object.fromEntries(
  THEMES.map((theme) => [theme.value, theme.className]),
) as Record<SectionTheme, string>

export const isTheme = (value: unknown): value is SectionTheme =>
  THEMES.some((theme) => theme.value === value)

export const isDarkTheme = (value: unknown): boolean =>
  THEMES.find((theme) => theme.value === value)?.dark ?? false

/**
 * The spacing steps above and below a section, in frame px: the design's 160 (most sections), 120
 * and 80 on desktop, and their 390-frame values.
 */
export const SPACINGS = [
  { value: 'none', label: 'None', desktop: 0, mobile: 0 },
  { value: '80', label: 'S', desktop: 80, mobile: 48 },
  { value: '120', label: 'M', desktop: 120, mobile: 64 },
  { value: '160', label: 'L', desktop: 160, mobile: 80 },
] as const

export type SpacingStep = (typeof SPACINGS)[number]['value']

export const DEFAULT_SPACING: SpacingStep = '160'

/** A step's frame px, or null for none or an unknown value. */
export function spacingOf(value: unknown): { desktop: number; mobile: number } | null {
  const step = SPACINGS.find((s) => s.value === value)
  return step && step.desktop ? { desktop: step.desktop, mobile: step.mobile } : null
}
