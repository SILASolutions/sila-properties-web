'use client'

import { useParams } from 'next/navigation'

import { ArrowLink } from '@/design/primitives/ArrowLink'
import { Grid12 } from '@/design/primitives/Grid12'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { localizePath } from '@/lib/links'
import { Field } from '@/motion/Field'
import type { UiString } from '@/payload-types'

export type NotFoundStrings = UiString['notFound']

/**
 * The 404 view: a dark hero with the pattern field, words from UI Strings in the visitor's
 * locale, read from the URL (not-found pages get no params).
 */
export function NotFoundView({ strings }: { strings: Record<Locale, NotFoundStrings> }) {
  const params = useParams<{ locale?: string }>()
  const locale = params?.locale && isLocale(params.locale) ? params.locale : defaultLocale
  const words = strings[locale]

  return (
    <main id="main">
      <Section theme="burgundy" spacingTop="none" spacingBottom="none" label={words.label}>
        <div className="relative h-600 min-h-[420px] overflow-hidden d:h-760">
          <Field pattern={3} />
          <Grid12 className="absolute inset-x-0 bottom-32 d:bottom-48">
            <Label className="full">{words.label}</Label>
            <h1 className="t104 full mt-24 d:col-span-9">
              <HeadlineText text={words.title} />
            </h1>
            <p className="b24 m full mt-24 d:col-span-5">{words.body}</p>
            <ArrowLink className="full mt-24" href={localizePath('/', locale)}>
              {words.link}
            </ArrowLink>
          </Grid12>
        </div>
      </Section>
    </main>
  )
}
