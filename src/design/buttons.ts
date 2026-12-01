/**
 * This site's call-to-action styles, from the design (docs/DESIGN_INVENTORY.md, ADR-0002). The
 * engine's CTA field and its `Cta` part read them from here, so another site's design changes this
 * file, not the engine. `link` draws the text link; the others are `Button` variants.
 */
export const CTA_STYLES = [
  {
    value: 'outline',
    label: 'Button, outlined (takes the section’s colours)',
  },
  {
    value: 'clay',
    label: 'Button, filled in Fired Clay with an arrow (Enquire, Register your interest)',
  },
  { value: 'link', label: 'Text link' },
] as const

export type CtaStyle = (typeof CTA_STYLES)[number]['value']

/** The Button variants: every CTA style but the text link. */
export type ButtonVariant = Exclude<CtaStyle, 'link'>

export const DEFAULT_CTA_STYLE: CtaStyle = 'outline'
