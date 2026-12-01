import type { ModuleString } from '@/payload-types'

/** Module Strings' insights words. */
export type InsightWords = ModuleString['insights']

/** Each type's singular word, and its tab's, in Module Strings' insights group. */
export const INSIGHT_TYPES = {
  article: { one: 'article', tab: 'articles' },
  'case-study': { one: 'caseStudy', tab: 'caseStudies' },
  press: { one: 'pressItem', tab: 'press' },
  report: { one: 'report', tab: 'reports' },
} as const

/** An insight's type in words ('' when it has none). */
export const insightType = (type: string | null | undefined, words: InsightWords) =>
  type && type in INSIGHT_TYPES ? words[INSIGHT_TYPES[type as keyof typeof INSIGHT_TYPES].one] : ''

/** A date as the site writes it ("28 October 2026"), on India's calendar. */
export const insightDate = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(value))
    : ''
