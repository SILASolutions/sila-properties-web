import type { CSSProperties } from 'react'

import { DEFAULT_CTA_STYLE } from '@/design/buttons'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { Button } from '@/design/primitives/Button'
import type { Locale } from '@/i18n/config'
import { hrefFor } from '@/lib/links'
import type { CtaField } from '@/payload-types'

import { divisionOf } from './content'

type CtaData = Partial<CtaField> | null | undefined

/**
 * Where a call to action goes. A division preselect rides along as `?division=<slug>` for the
 * enquiry form on the page it opens (BLUEPRINT §6.1, M8).
 */
export function ctaHref(cta: CtaData, locale: Locale): string | null {
  const href = hrefFor(cta, locale)
  if (!href) return null
  const slug = divisionOf(cta?.division)?.slug
  if (!slug) return href
  const [path = '', hash] = href.split('#')
  const query = `${path.includes('?') ? '&' : '?'}division=${encodeURIComponent(slug)}`
  return `${path}${query}${hash ? `#${hash}` : ''}`
}

type CtaProps = {
  cta: CtaData
  locale: Locale
  /** Overrides the CTA's own style, where the design fixes it. */
  variant?: CtaField['style']
  className?: string
  style?: CSSProperties
}

/** A CTA as one of the design's buttons or as its text link; nothing when it's incomplete. */
export function Cta({ cta, locale, variant, className, style }: CtaProps) {
  const href = ctaHref(cta, locale)
  if (!href || !cta?.label) return null
  const kind = variant ?? cta.style ?? DEFAULT_CTA_STYLE
  const newTab = cta.newTab ?? undefined
  if (kind === 'link') {
    return (
      <ArrowLink href={href} newTab={newTab} className={className} style={style} cta>
        {cta.label}
      </ArrowLink>
    )
  }
  return (
    <Button href={href} newTab={newTab} variant={kind} className={className} style={style} cta>
      {cta.label}
    </Button>
  )
}
