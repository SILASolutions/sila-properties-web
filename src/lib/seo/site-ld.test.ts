import { describe, expect, it } from 'vitest'

import { hashRoutes, legacyHashScript } from './legacy-hash'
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

describe('the reference’s hash routes', () => {
  it('map each page’s slug to its path in the language, the first page of a slug winning', () => {
    expect(
      hashRoutes([
        { english: '/about', local: '/about' },
        { english: '/services/facilities', local: '/services/facilities' },
        { english: '/legal/facilities', local: '/legal/facilities' },
      ]),
    ).toEqual({ about: '/about', facilities: '/services/facilities' })
  })

  it('go there before anything is drawn, and leave other hashes alone', () => {
    const run = (hash: string) => {
      const replaced: string[] = []
      const location = { hash, replace: (to: string) => replaced.push(to) }
      new Function('location', legacyHashScript({ about: '/about' }))(location)
      return replaced
    }
    expect(run('#about')).toEqual(['/about'])
    expect(run('#home-c')).toEqual([])
    expect(run('#constructor')).toEqual([])
    expect(run('')).toEqual([])
  })

  it('can’t be broken out of by a page’s path', () => {
    expect(legacyHashScript({ x: '</script><script>alert(1)</script>' })).not.toContain('</script>')
  })
})
