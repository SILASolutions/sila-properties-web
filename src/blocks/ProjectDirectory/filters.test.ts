import { describe, expect, it } from 'vitest'

import { keyOf, matches, NO_FILTERS, readFilters, withFilters } from './filters'

const known = {
  sector: new Set(['commercial']),
  city: new Set(['mumbai', 'navi-mumbai']),
  division: new Set(['facilities']),
}

describe('the directory’s filters in the address', () => {
  it('reads what the directory knows and ignores the rest', () => {
    expect(
      readFilters('?sector=commercial&city=atlantis&division=facilities&still', known),
    ).toEqual({
      sector: 'commercial',
      city: '',
      division: 'facilities',
    })
    expect(readFilters('', known)).toEqual(NO_FILTERS)
  })

  it('writes them, keeping the address’s other parameters and its hash', () => {
    expect(
      withFilters('http://site.test/projects?still&city=pune#map', {
        sector: '',
        city: 'mumbai',
        division: 'facilities',
      }),
    ).toBe('/projects?still=&city=mumbai&division=facilities#map')
    expect(withFilters('http://site.test/projects?city=mumbai', NO_FILTERS)).toBe('/projects')
  })

  it('matches a project on every chosen filter', () => {
    const project = { sector: 'commercial', city: 'mumbai', divisions: ['facilities', 'advisory'] }
    expect(matches(project, NO_FILTERS)).toBe(true)
    expect(matches(project, { ...NO_FILTERS, division: 'advisory', city: 'mumbai' })).toBe(true)
    expect(matches(project, { ...NO_FILTERS, sector: 'residential' })).toBe(false)
  })

  it('keys a place by its name', () => {
    expect(keyOf('Navi Mumbai')).toBe('navi-mumbai')
    expect(keyOf('Bengaluru')).toBe('bengaluru')
    expect(keyOf('  Hospitality & Clubs ')).toBe('hospitality-and-clubs')
  })
})
