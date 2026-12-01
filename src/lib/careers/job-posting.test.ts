import { describe, expect, it } from 'vitest'

import { endOfDayInIndia, jobPostingLd, ldJson } from './job-posting'

const paragraph = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        version: 1,
        format: '',
        indent: 0,
        direction: 'ltr',
        textFormat: 0,
        children: [
          { type: 'text', text, version: 1, format: 0, detail: 0, mode: 'normal', style: '' },
        ],
      },
    ],
  },
})

const job = {
  id: 7,
  title: 'Facility Manager',
  type: 'full-time',
  city: 'Mumbai',
  description: paragraph('Run a portfolio of commercial sites.'),
  openings: 2,
  createdAt: '2026-11-06T10:00:00.000Z',
  closingDate: '2027-06-30T12:00:00.000Z',
}

describe('jobPostingLd', () => {
  const ld = jobPostingLd(job, {
    siteName: 'Example',
    siteUrl: 'https://example.com',
    url: 'https://example.com/careers/facility-manager',
  })

  it('has every property Google requires', () => {
    expect(ld).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: 'Facility Manager',
      datePosted: '2026-11-06T10:00:00.000Z',
      hiringOrganization: {
        '@type': 'Organization',
        name: 'Example',
        sameAs: 'https://example.com',
      },
      jobLocation: {
        '@type': 'Place',
        address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressCountry: 'IN' },
      },
    })
    // The description in HTML, as Google asks.
    expect(ld.description).toContain('<p>Run a portfolio of commercial sites.</p>')
  })

  it('has the recommended ones the site knows', () => {
    expect(ld).toMatchObject({
      validThrough: '2027-06-30T23:59:59+05:30',
      employmentType: 'FULL_TIME',
      identifier: { '@type': 'PropertyValue', name: 'Example', value: '7' },
      directApply: true,
      totalJobOpenings: 2,
    })
  })
})

describe('endOfDayInIndia', () => {
  it('ends the closing day at midnight in India, whatever time the date was stored at', () => {
    expect(endOfDayInIndia('2027-06-29T18:30:00.000Z')).toBe('2027-06-30T23:59:59+05:30')
    expect(endOfDayInIndia('2027-06-30T12:00:00.000Z')).toBe('2027-06-30T23:59:59+05:30')
  })
})

describe('ldJson', () => {
  it('can’t close the script early', () => {
    expect(ldJson({ title: '</script><script>alert(1)</script>' })).not.toContain('</script>')
  })
})
