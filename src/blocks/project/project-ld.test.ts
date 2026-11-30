import { describe, expect, it } from 'vitest'

import { projectLd, reraLine } from './project-ld'

const URL = 'https://silaproperties.test/projects/inner-circle'

const project = {
  name: 'Inner Circle',
  tagline: 'Homes around a private garden',
  lead: null,
  category: 'city-residences',
  city: 'Mumbai',
  state: 'Maharashtra',
  geo: { lat: 18.9696, lng: 72.8197 },
  rera: {
    authority: 'MahaRERA',
    registrations: [
      { id: 'a', number: 'P51900000001', label: 'Phase 1' },
      { id: 'b', number: 'P51900000002', label: null },
    ],
  },
} as Parameters<typeof projectLd>[0]

describe('a project’s structured data', () => {
  it('is a Residence with its address, point on the map and RERA registrations', () => {
    expect(projectLd(project, { url: URL, image: 'https://cdn.test/ic.jpg' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Residence',
      '@id': `${URL}#place`,
      name: 'Inner Circle',
      description: 'Homes around a private garden',
      url: URL,
      image: ['https://cdn.test/ic.jpg'],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mumbai',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
      geo: { '@type': 'GeoCoordinates', latitude: 18.9696, longitude: 72.8197 },
      identifier: [
        {
          '@type': 'PropertyValue',
          propertyID: 'MahaRERA',
          value: 'P51900000001',
          name: 'Phase 1',
        },
        { '@type': 'PropertyValue', propertyID: 'MahaRERA', value: 'P51900000002' },
      ],
    })
  })

  it('is a Place for a workplace, and leaves out what the record doesn’t hold', () => {
    const data = projectLd(
      {
        ...project,
        category: 'workplaces',
        tagline: '',
        state: null,
        geo: { lat: null, lng: null },
        rera: { authority: 'MahaRERA', registrations: [] },
      },
      { url: URL },
    )
    expect(data['@type']).toBe('Place')
    expect(data).not.toHaveProperty('geo')
    expect(data).not.toHaveProperty('identifier')
    expect(data).not.toHaveProperty('image')
    expect(data).not.toHaveProperty('description')
    expect(data.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Mumbai',
      addressCountry: 'IN',
    })
  })
})

describe('the RERA line for a project’s description', () => {
  it('names the authority and every registration', () => {
    expect(reraLine(project)).toBe('MahaRERA P51900000001, P51900000002')
  })

  it('is empty without registrations', () => {
    expect(reraLine({ rera: { registrations: [] } })).toBe('')
    expect(reraLine({ rera: undefined })).toBe('')
  })

  it('leaves out a placeholder the owner still has to replace, here and in the data', () => {
    const pending = { rera: { authority: 'MahaRERA', registrations: [{ number: '[to confirm]' }] } }
    expect(reraLine(pending)).toBe('')
    expect(projectLd({ ...project, ...pending }, { url: URL })).not.toHaveProperty('identifier')
  })
})
