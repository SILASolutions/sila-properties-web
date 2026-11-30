'use client'

import { useParams } from 'next/navigation'

import { Button } from '@/design/primitives/Button'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { localizePath } from '@/lib/links'
import type { UiString } from '@/payload-types'

export type NotFoundStrings = UiString['notFound']

/**
 * The 404 view (no design): the sent state's screen (reference/v7 d-sent-1, layout.css `.ty`):
 * the copper square, the label, the title, a line and the way home, on Deep Burgundy. Words from
 * UI Strings in the visitor's locale, read from the URL (not-found pages get no params).
 */
export function NotFoundView({ strings }: { strings: Record<Locale, NotFoundStrings> }) {
  const params = useParams<{ locale?: string }>()
  const locale = params?.locale && isLocale(params.locale) ? params.locale : defaultLocale
  const words = strings[locale]

  return (
    <main id="main">
      <Section
        theme="burgundy"
        grid
        spacingTop="none"
        spacingBottom="none"
        className="ty"
        label={words.label}
      >
        <span className="ty-sq" aria-hidden="true" />
        <Label className="ty-l">{words.label}</Label>
        <h1 className="t128">
          <HeadlineText text={words.title} />
        </h1>
        <p className="b24">{words.body}</p>
        <div className="btns">
          <Button href={localizePath('/', locale)}>{words.link}</Button>
        </div>
      </Section>
    </main>
  )
}
