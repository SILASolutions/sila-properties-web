/**
 * schema.org structured data (BLUEPRINT §10): the organisation and the website (with its search)
 * on the home page, the corporate office as a local business, a service per division, Article
 * for an insight and BreadcrumbList for a page's trail. JobPosting lives with the careers code
 * (src/lib/careers/job-posting.ts). Names and addresses come from the CMS (Site Settings, the
 * Footer), never from code.
 */
type Person = { name?: string | null }

/** The wordmark file, which search engines show as the logo. */
export const logoUrl = (siteUrl: string) => `${siteUrl}/brand/wordmark-stacked.svg`

/** The organisation as the other nodes refer to it. */
const organizationRef = (siteName: string, siteUrl: string) => ({
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: siteName,
  url: siteUrl,
})

export function organizationLd({
  siteName,
  siteUrl,
  sameAs,
}: {
  siteName: string
  siteUrl: string
  /** Its profiles elsewhere (the Footer's social links). */
  sameAs: string[]
}) {
  return {
    '@context': 'https://schema.org',
    ...organizationRef(siteName, siteUrl),
    logo: { '@type': 'ImageObject', url: logoUrl(siteUrl) },
    ...(sameAs.length ? { sameAs } : {}),
  }
}

/** The website and its search, which search engines may offer from their own results. */
export function websiteLd({
  siteName,
  siteUrl,
  searchUrl,
  language,
}: {
  siteName: string
  siteUrl: string
  /** The search page's address in this language; the query follows as ?q=. */
  searchUrl: string
  language: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: siteName,
    url: siteUrl,
    inLanguage: language,
    publisher: { '@id': `${siteUrl}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${searchUrl}?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

export type PostalAddress = {
  streetAddress?: string | null
  locality?: string | null
  region?: string | null
  postalCode?: string | null
  country?: string | null
}

/** The corporate office, as a local business: its address, and how to reach it. */
export function localBusinessLd({
  siteName,
  siteUrl,
  url,
  address,
  telephone,
  email,
}: {
  siteName: string
  siteUrl: string
  /** The page about it (the contact page). */
  url: string
  address: PostalAddress
  telephone?: string | null
  email?: string | null
}) {
  const parts = {
    streetAddress: address.streetAddress,
    addressLocality: address.locality,
    addressRegion: address.region,
    postalCode: address.postalCode,
    addressCountry: address.country,
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#office`,
    name: siteName,
    url,
    image: logoUrl(siteUrl),
    address: {
      '@type': 'PostalAddress',
      ...Object.fromEntries(Object.entries(parts).filter(([, value]) => value)),
    },
    ...(telephone ? { telephone } : {}),
    ...(email ? { email } : {}),
    parentOrganization: organizationRef(siteName, siteUrl),
  }
}

/** A division's service, provided across India. */
export function serviceLd({
  name,
  description,
  url,
  siteName,
  siteUrl,
}: {
  name: string
  description?: string | null
  url: string
  siteName: string
  siteUrl: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    serviceType: name,
    ...(description ? { description } : {}),
    url,
    provider: organizationRef(siteName, siteUrl),
    areaServed: { '@type': 'Country', name: 'India' },
  }
}

export function articleLd({
  title,
  description,
  image,
  published,
  modified,
  authors,
  url,
  siteName,
  siteUrl,
}: {
  title: string
  description?: string | null
  image?: string | null
  published: string
  modified: string
  authors: Person[]
  url: string
  siteName: string
  siteUrl: string
}) {
  const organization = {
    ...organizationRef(siteName, siteUrl),
    logo: { '@type': 'ImageObject', url: logoUrl(siteUrl) },
  }
  const people = authors.filter((person) => person.name)
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    // Google shows up to 110 characters of a headline.
    headline: title.slice(0, 110),
    ...(description ? { description } : {}),
    ...(image ? { image: [image] } : {}),
    datePublished: published,
    dateModified: modified,
    author: people.length
      ? people.map((person) => ({ '@type': 'Person', name: person.name }))
      : organization,
    publisher: organization,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }
}

export function breadcrumbLd(trail: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: step.url,
    })),
  }
}

/** JSON for a `<script type="application/ld+json">` that can't close the script early. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')
