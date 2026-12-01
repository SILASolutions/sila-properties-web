import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'

/**
 * A job as Google for Jobs reads it (BLUEPRINT §8.2): schema.org JobPosting with Google's
 * required properties (title, description, datePosted, hiringOrganization, jobLocation) and the
 * recommended ones the site knows (validThrough, employmentType, identifier, directApply).
 */
type JobLike = {
  id: number | string
  title: string
  type?: string | null
  city?: string | null
  description?: unknown
  openings?: number | null
  createdAt: string
  closingDate?: string | null
}

const EMPLOYMENT: Record<string, string> = {
  'full-time': 'FULL_TIME',
  contract: 'CONTRACTOR',
  internship: 'INTERN',
}

/** The end of the closing day in India: a job is open through its closing day. */
export function endOfDayInIndia(date: string): string {
  const day = new Date(new Date(date).getTime() + 330 * 60_000).toISOString().slice(0, 10)
  return `${day}T23:59:59+05:30`
}

export function jobPostingLd(
  job: JobLike,
  { siteName, siteUrl, url }: { siteName: string; siteUrl: string; url: string },
) {
  const description = job.description
    ? convertLexicalToHTML({
        data: job.description as Parameters<typeof convertLexicalToHTML>[0]['data'],
      })
    : job.title
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description,
    datePosted: job.createdAt,
    ...(job.closingDate ? { validThrough: endOfDayInIndia(job.closingDate) } : {}),
    ...(job.type && EMPLOYMENT[job.type] ? { employmentType: EMPLOYMENT[job.type] } : {}),
    identifier: { '@type': 'PropertyValue', name: siteName, value: String(job.id) },
    hiringOrganization: {
      '@type': 'Organization',
      name: siteName,
      sameAs: siteUrl,
      logo: `${siteUrl}/brand/wordmark-stacked.svg`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(job.city ? { addressLocality: job.city } : {}),
        addressCountry: 'IN',
      },
    },
    directApply: true,
    url,
    ...(job.openings ? { totalJobOpenings: job.openings } : {}),
  }
}

export { ldJson } from '@/lib/seo/structured-data'
