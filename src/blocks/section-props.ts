import type { SectionProps, SectionSpacing } from '@/design/primitives/Section'
import { DEFAULT_THEME, isTheme, SPACINGS } from '@/design/sections'
import type { Locale } from '@/i18n/config'
import type { SectionSettings } from '@/payload-types'
import { editIdOf } from '@/visual-editor/sections'

/** What every block receives besides its own fields. */
export type BlockContext = {
  locale: Locale
  /** The first block on the page holds the page's h1. */
  isFirst: boolean
}

type Spacing = SectionSettings['spacingTop']

const LARGEST = SPACINGS[SPACINGS.length - 1]!

/** A stored spacing step (src/design/sections.ts) as Section's spacing. */
function spacing(
  value: Spacing | undefined,
  custom: { desktop?: number | null; mobile?: number | null },
): SectionSpacing {
  if (value === 'none') return 'none'
  if (value === 'custom')
    return { desktop: custom.desktop ?? LARGEST.desktop, mobile: custom.mobile ?? LARGEST.mobile }
  const step = SPACINGS.find((s) => s.value === value) ?? LARGEST
  return { desktop: step.desktop, mobile: step.mobile }
}

/** A block's section settings (src/payload/fields/section-settings.ts) as Section props. */
export function sectionProps(settings: SectionSettings | null | undefined): SectionProps {
  const custom = settings?.customSpacing
  return {
    theme: isTheme(settings?.theme) ? settings.theme : DEFAULT_THEME,
    spacingTop: spacing(settings?.spacingTop, {
      desktop: custom?.topDesktop,
      mobile: custom?.topMobile,
    }),
    spacingBottom: spacing(settings?.spacingBottom, {
      desktop: custom?.bottomDesktop,
      mobile: custom?.bottomMobile,
    }),
    snap: settings?.snap ?? 'auto',
    anchor: settings?.anchor || undefined,
    hideOn: settings?.hideOn === 'none' ? undefined : (settings?.hideOn ?? undefined),
    motion: settings?.motion === 'off' ? 'off' : undefined,
    editId: editIdOf(settings),
  }
}

/** Whether a block is inside its visibility window (both ends optional). */
export function isVisible(settings: SectionSettings | null | undefined, now = new Date()): boolean {
  const from = settings?.visibleFrom ? new Date(settings.visibleFrom) : null
  const until = settings?.visibleUntil ? new Date(settings.visibleUntil) : null
  return (!from || now >= from) && (!until || now < until)
}
