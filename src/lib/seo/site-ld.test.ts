import { describe, expect, it } from 'vitest'

import { localBusinessLd, organizationLd, serviceLd, websiteLd } from './structured-data'

const site = { siteName: 'Example', siteUrl: 'https://site.test' }

describe('the site’s structured data', () => {
  it('names the organisation, its logo and its profiles', () => {
    expect(organizationLd({ ...site, sameAs: ['https://www.linkedin.com/company/x'] })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': 'https://site.test/#organization',
      name: 'Example',
      url: 'https://site.test',
      logo: { '@type': 'ImageObject', url: 'https://site.test/brand/wordmark-stacked.svg' },
      sameAs: ['https://www.linkedin.com/company/x'],
    })
    expect(organizationLd({ ...site, sameAs: [] })).not.toHaveProperty('sameAs')
  })

  it('gives the website its search, as search engines read it', () => {
    expect(
      websiteLd({ ...site, searchUrl: 'https://site.test/hi/search', language: 'hi-IN' }),
    ).toMatchObject({
      '@type': 'WebSite',
      inLanguage: 'hi-IN',
      publisher: { '@id': 'https://site.test/#organization' },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://site.test/hi/search?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    })
  })

  it('gives the office its address in parts, leaving out what isn’t known', () => {
    const office = localBusinessLd({
      ...site,
      url: 'https://site.test/contact',
      address: {
        streetAddress: 'A-301, Neelam Centre',
        locality: 'Mumbai',
        region: 'Maharashtra',
        postalCode: '400030',
        country: 'IN',
      },
      telephone: '+91 22 0000 0000',
    })
    expect(office).toMatchObject({
      '@type': 'LocalBusiness',
      url: 'https://site.test/contact',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'A-301, Neelam Centre',
        addressLocality: 'Mumbai',
        addressRegion: 'Maharashtra',
        postalCode: '400030',
        addressCountry: 'IN',
      },
      telephone: '+91 22 0000 0000',
      parentOrganization: { '@id': 'https://site.test/#organization' },
    })
    expect(office).not.toHaveProperty('email')
    expect(localBusinessLd({ ...site, url: 'u', address: { locality: 'Mumbai' } }).address).toEqual(
      { '@type': 'PostalAddress', addressLocality: 'Mumbai' },
    )
  })

  it('describes a division as a service across India', () => {
    expect(
      serviceLd({
        ...site,
        name: 'Integrated Facility Management',
        description: 'Keeps buildings running.',
        url: 'https://site.test/services/facilities',
      }),
    ).toMatchObject({
      '@type': 'Service',
      name: 'Integrated Facility Management',
      serviceType: 'Integrated Facility Management',
      provider: { '@id': 'https://site.test/#organization' },
      areaServed: { '@type': 'Country', name: 'India' },
    })
  })
})
