import { z } from 'zod'

/**
 * Where a visitor came from (BLUEPRINT §8.1). The proxy keeps the first landing that tells
 * something (UTM tags, or a referrer from another site) in a first-party cookie for 90 days.
 * A lead records it, and its source is worked out from it.
 */
export const ATTRIBUTION_COOKIE = 'sila-first-touch'
export const ATTRIBUTION_MAX_AGE = 60 * 60 * 24 * 90

const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content'] as const

const text = (max: number) => z.string().trim().min(1).max(max)

const attributionSchema = z.object({
  utm: z.partialRecord(z.enum(UTM_KEYS), text(100)).default({}),
  referrer: text(500).optional(),
  landing: text(500).optional(),
  at: z.iso.datetime().optional(),
})

export type Attribution = z.infer<typeof attributionSchema>

const isExternal = (referrer: string, host: string) => {
  try {
    return new URL(referrer).host !== host
  } catch {
    return false
  }
}

/** The first touch from a landing URL and its referrer, or null when they tell nothing. */
export function firstTouch(
  url: URL,
  referrer: string | null,
  now = new Date(),
): Attribution | null {
  const utm: Attribution['utm'] = {}
  for (const key of UTM_KEYS) {
    const value = url.searchParams.get(`utm_${key}`)?.trim()
    if (value) utm[key] = value.slice(0, 100)
  }
  const external = referrer && isExternal(referrer, url.host) ? referrer.slice(0, 500) : undefined
  if (!Object.keys(utm).length && !external) return null
  return {
    utm,
    referrer: external,
    landing: `${url.pathname}${url.search}`.slice(0, 500),
    at: now.toISOString(),
  }
}

export const encodeAttribution = (attribution: Attribution) =>
  encodeURIComponent(JSON.stringify(attribution))

/** The cookie's value, or null when it's missing or not what the proxy wrote. */
export function readAttribution(cookie: string | undefined | null): Attribution | null {
  if (!cookie) return null
  try {
    const parsed = attributionSchema.safeParse(JSON.parse(decodeURIComponent(cookie)))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

/** A lead's source: its UTM source, else the site that referred it, else "direct". */
export function sourceOf({
  utm,
  referrer,
}: {
  utm?: { source?: string | null } | null
  referrer?: string | null
}): string {
  if (utm?.source) return utm.source
  if (referrer) {
    try {
      return new URL(referrer).hostname.replace(/^www\./, '')
    } catch {
      // Not a URL: fall through.
    }
  }
  return 'direct'
}
